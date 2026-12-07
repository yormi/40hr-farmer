import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { createHash } from "node:crypto";
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { isAuthorized, listConversations, loadConfig, loadFeedback, receiveInbound, saveConfig, saveFeedback } from "./manychat.ts";

const PORT = 8791;
const CHAT_MODEL = "claude-sonnet-5-5";
const TITLE_MODEL = "claude-haiku-5-5";
const here = path.dirname(fileURLToPath(import.meta.url));
const secretsFile = path.resolve(here, "../../../.secrets/anthropic.env");
const pageSource = readFileSync(path.join(here, "index.html"), "utf8");
const version = createHash("sha256").update(pageSource).update(String(Date.now())).digest("hex").slice(0, 12);
const page = pageSource.replace("__APP_VERSION__", version);

export type Beat = { id: string; title: string; question: string; show: string };

export type Block = {
  id: string;
  type: "step" | "condition";
  title: string;
  prompt: string;
  info: string[];
  quickReplies?: string[];
  linkButtons?: { caption: string; url: string }[];
  images?: { name: string; url: string }[];
  beat?: string;
  next: { target: string; condition: string }[];
};

const TurnSchema = z.object({
  replies: z.array(z.string()).describe("Messages sent one after another this turn"),
  quickReplies: z
    .array(z.string())
    .describe("Quick reply buttons under the last message, 20 characters max each. The step's default quick replies unless its instructions say otherwise. Empty for none"),
  linkButtons: z
    .array(z.object({ caption: z.string(), url: z.string() }))
    .describe("Buttons under the last message that open a URL, 3 max, 20 characters max per caption. The step's default link buttons unless its instructions say otherwise. Empty for none"),
  step: z.number().int().describe("Number of the plan step this turn's messages belong to, 0 when the plan is complete"),
  collected: z
    .array(z.object({ field: z.string(), value: z.string() }))
    .describe("Info learned or corrected this turn. field is the variable name exactly, without the format. value is written in the variable's format when it has one, e.g. \"1st week of May\", never a week number"),
  humanStepped: z.boolean().describe("True only when the farmer's last message clearly answers something you never said: a person on our team wrote to them directly"),
});

if (existsSync(secretsFile)) process.loadEnvFile(secretsFile);
const manychatSecretsFile = path.resolve(here, "../../../.secrets/manychat.env");
if (existsSync(manychatSecretsFile)) process.loadEnvFile(manychatSecretsFile);
const client = new Anthropic();

function buildSystemPrompt(plan: Block[], collected: Record<string, string>, tone: string, instructions: string, startId?: string, story: Beat[] = []) {
  const beatTitle = (id?: string) => story.find((beat) => beat.id === id)?.title;
  const stepNumber = (id: string) => plan.findIndex((block) => block.id === id) + 1;
  const start =
    plan.find((block) => block.id === startId) ??
    plan.find((block) => !plan.some((other) => other.next.some((edge) => edge.target === block.id))) ??
    plan[0];
  const steps = plan
    .map((block, index) => {
      if (block.type === "condition") {
        const branches = block.next
          .map((edge) => `  - when ${edge.condition || "otherwise"}: Step ${stepNumber(edge.target)}`)
          .join("\n");
        return `Step ${index + 1} (condition): ${block.title}\nPrecisions: ${block.prompt}\nBranches:\n${branches}\nSend no message for this step. Pick the branch that fits and continue with that step.`;
      }
      // An info line is "variable name | expected format".
      const info = block.info
        .map((line) => {
          const [name, format] = line.split("|").map((part) => part.trim());
          return `  - ${name}${format ? ` (format: ${format})` : ""}: ${collected[name] ?? "not yet"}`;
        })
        .join("\n");
      const quickReplies = block.quickReplies?.length
        ? `\nDefault quick replies: ${block.quickReplies.join(" | ")}`
        : "";
      const linkButtons = block.linkButtons?.length
        ? `\nDefault link buttons: ${block.linkButtons.map((button) => `${button.caption} (${button.url})`).join(" | ")}`
        : "";
      const images = block.images?.length ? `\nImages: ${block.images.map((image) => image.name).join(", ")}` : "";
      const leadsTo = block.next.length ? `Step ${stepNumber(block.next[0].target)}` : "end of the plan";
      const beat = beatTitle(block.beat) ? `\nBeat: ${beatTitle(block.beat)}` : "";
      return `Step ${index + 1}: ${block.title}${beat}\nInstructions: ${block.prompt}\nInfo to get:\n${info}${quickReplies}${linkButtons}${images}\nLeads to: ${leadsTo}`;
    })
    .join("\n\n");
  const collectedLines = Object.entries(collected).map(([label, value]) => `- ${label}: ${value}`).join("\n");
  const collectedSection = collectedLines ? `Info collected so far, use it in computations:\n${collectedLines}\n\n` : "";
  const storyLines = story
    .map((beat, index) => `${index + 1}. ${beat.title}. The farmer wonders: ${beat.question}. We show: ${beat.show}.`)
    .join("\n");
  const storySection = storyLines ? `The story the conversation tells, beat by beat. Each step serves a beat. Context only: never send a message the steps don't ask for.\n${storyLines}\n\n` : "";
  const instructionsSection = instructions.trim() ? `Instructions:\n${instructions}\n\n` : "";
  return `${instructionsSection}${storySection}Conversation plan, as a graph. Start at Step ${start ? stepNumber(start.id) : 1}.

${steps}

${collectedSection}A reply that is exactly [image: name] sends that image.
A reply that is exactly [pause] adds a dramatic pause before the next message.

When a step is done, continue in the same turn with the next step's messages. No filler like "Let's keep going". When the plan ends, send only the last step's messages and nothing after them.

Tone:
${tone}`;
}

async function chat(plan: Block[], messages: Anthropic.MessageParam[], collected: Record<string, string>, tone: string, instructions: string, startId?: string, story: Beat[] = []) {
  const response = await client.beta.messages.parse({
    model: CHAT_MODEL,
    max_tokens: 16000,
    system: buildSystemPrompt(plan, collected, tone, instructions, startId, story),
    messages,
    output_config: { effort: "low", format: zodOutputFormat(TurnSchema) },
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
  });
  if (response.stop_reason === "refusal") {
    return { replies: ["Sorry, I can't help with that one."], quickReplies: [], linkButtons: [], step: null, collected, humanStepped: false };
  }
  if (!response.parsed_output) throw new Error("Could not read Claude's answer");
  const learned = Object.fromEntries(response.parsed_output.collected.map((entry) => [entry.field, entry.value]));
  const quickReplies = response.parsed_output.quickReplies.map((caption) => caption.trim()).filter((caption) => caption && caption.length <= 20);
  const linkButtons = response.parsed_output.linkButtons
    .filter((button) => button.caption.trim() && button.caption.trim().length <= 20 && /^https?:\/\//.test(button.url))
    .slice(0, 3);
  return { replies: response.parsed_output.replies, quickReplies, linkButtons, step: response.parsed_output.step, collected: { ...collected, ...learned }, humanStepped: response.parsed_output.humanStepped };
}

const DummySchema = z.object({ values: z.array(z.object({ field: z.string(), value: z.string() })) });

async function makeDummyValues(labels: string[]) {
  const response = await client.messages.parse({
    model: TITLE_MODEL,
    max_tokens: 4000,
    system: "Invent a realistic answer for each field, as a small tomato grower would type it in a chat. A few words at most, like '120k USD' or '30,000'. Use the field names exactly. A field written 'name | format' takes an answer in that format, and its field is the name alone.",
    messages: [{ role: "user", content: JSON.stringify(labels) }],
    output_config: { format: zodOutputFormat(DummySchema) },
  });
  const entries = response.parsed_output?.values ?? [];
  return { values: Object.fromEntries(entries.map((entry) => [entry.field.split("|")[0].trim(), entry.value])) };
}

async function makeTitle(text: string, kind: string) {
  const response = await client.messages.create({
    model: TITLE_MODEL,
    max_tokens: 1000,
    system:
      kind === "condition"
        ? "Write a title of at most 4 words naming what these branch conditions check. Reply with the title only. No quotes. No period."
        : "Write a title of at most 4 words for this instruction to a chatbot. Reply with the title only. No quotes. No period.",
    messages: [{ role: "user", content: text }],
  });
  const title = response.content.flatMap((block) => (block.type === "text" ? [block.text] : [])).join("");
  return { title: title.trim() };
}

const imagesDirectory = path.join(here, "data", "images");
const IMAGE_TYPES: Record<string, string> = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp" };

function saveImage(dataUrl: string) {
  const match = /^data:image\/(png|jpe?g|gif|webp);base64,(.+)$/.exec(dataUrl);
  if (!match) throw new Error("Use a PNG, JPG, GIF or WebP image");
  const file = `${randomUUID()}.${match[1]}`;
  mkdirSync(imagesDirectory, { recursive: true });
  writeFileSync(path.join(imagesDirectory, file), Buffer.from(match[2], "base64"));
  return { url: `/images/${file}` };
}

const ReviewSchema = z.object({
  reply: z.string().describe("Short answer to the user, plain text"),
  changes: z
    .array(z.object({ before: z.string(), after: z.string(), reason: z.string() }))
    .describe("Current suggestions. before is copied exactly from the prompt. Empty when nothing is worth changing"),
});

async function reviewPrompt(prompt: string, history: Anthropic.MessageParam[]) {
  const response = await client.beta.messages.parse({
    model: CHAT_MODEL,
    max_tokens: 16000,
    system: `You help a French Canadian founder polish Instagram DM copy sent to small tomato growers.
The prompt below tells a chatbot what to send. Review only the text inside quotes "": those are the messages sent. Never change the instructions outside quotes.
Suggest simpler, more native English. Keep the meaning, emojis and {{placeholders}}. No dashes. Casual DM tone, short.
Only suggest changes worth making. Copy each "before" exactly from the prompt, as short as possible but unique.
When the user discusses, answer and update the full list of suggestions.

Current prompt:
${prompt}`,
    messages: history,
    output_config: { effort: "medium", format: zodOutputFormat(ReviewSchema) },
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
  });
  if (!response.parsed_output) throw new Error("Could not read Claude's answer");
  return response.parsed_output;
}

const FindingsSchema = z.object({
  findings: z
    .array(
      z.object({
        conversation: z.number().int().describe("Number of the conversation it comes from"),
        quote: z.string().describe("A bot message copied exactly from that conversation, the one the finding is about. Empty when it is about the conversation as a whole"),
        kind: z.enum(["bug", "improvement"]),
        note: z.string().describe("The problem, then the fix to make in the plan, naming the block number. 2 sentences max"),
      }),
    )
    .describe("Most valuable first. Only findings worth acting on"),
});

// Reviews real conversations against the plan to find bugs and improvements.
async function findProblems(plan: Block[], conversations: string[]) {
  const planText = plan.map((block, index) => `### Block ${index + 1}: ${block.title}\n${block.prompt}`).join("\n\n");
  const response = await client.beta.messages.parse({
    model: CHAT_MODEL,
    max_tokens: 16000,
    system: `You review Instagram DM conversations between a chatbot and small tomato growers, run from the plan below.
Goals, in order: give the farmer real value (numbers that make sense, help that fits their farm), qualify them (right fit for paid coaching or not), then convert the good fits into a booked call.
Find bugs (wrong or impossible numbers, misunderstood answers, broken flow, wrong branch) and improvements (where farmers got confused, slowed down or dropped, and what would help).
For each, point to the bot message and propose a concrete fix in the plan. Skip anything minor.

Plan:
${planText}`,
    messages: [{ role: "user", content: conversations.map((text, index) => `## Conversation ${index + 1}\n${text}`).join("\n\n") }],
    output_config: { effort: "high", format: zodOutputFormat(FindingsSchema) },
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
  });
  if (!response.parsed_output) throw new Error("Could not read Claude's answer");
  return response.parsed_output;
}

createServer(async (request, response) => {
  const sendJson = (status: number, payload: object) => {
    response.writeHead(status, { "Content-Type": "application/json" });
    response.end(JSON.stringify(payload));
  };

  if (request.url === "/ig-inbound" && request.method === "POST") {
    if (!isAuthorized(request.headers)) return sendJson(401, { error: "Unauthorized" });
    let body = "";
    for await (const chunk of request) body += chunk;
    console.log(" "); // journald drops empty lines, not a lone space
    console.log(`ig-inbound body: ${body}`);
    let inbound;
    try {
      inbound = JSON.parse(body);
    } catch {
      return sendJson(400, { error: "Bad JSON" });
    }
    response.writeHead(200).end();
    return void receiveInbound(inbound, (config, messages, collected) =>
      chat(config.plan, messages, collected, config.tone, config.instructions, undefined, config.story),
    );
  }
  if (request.url === "/test-ig" && request.method === "POST") {
    const username = (process.env.ALLOWED_USERNAMES ?? "").split(",")[0].trim();
    console.log(" ");
    console.log(`test-ig: simulating PROFIT for @${username}`);
    const status = await receiveInbound(
      { contact_id: process.env.TEST_CONTACT_ID, ig_username: username, trigger: "profit_comment" },
      (config, messages, collected) => chat(config.plan, messages, collected, config.tone, config.instructions, undefined, config.story),
    );
    return sendJson(200, { status: status ?? "Not sent, see the server log" });
  }
  const imageMatch = /^\/images\/([\w-]+\.(\w+))$/.exec(request.url ?? "");
  if (request.method === "GET" && imageMatch) {
    const file = path.join(imagesDirectory, imageMatch[1]);
    if (!existsSync(file)) return sendJson(404, { error: "No image" });
    response.writeHead(200, { "Content-Type": IMAGE_TYPES[imageMatch[2]] ?? "application/octet-stream" });
    return response.end(readFileSync(file));
  }
  if (request.method === "GET" && request.url === "/version") return sendJson(200, { version });
  if (request.method === "GET" && request.url === "/conversations") return sendJson(200, await listConversations());
  if (request.method === "GET" && request.url === "/feedback") return sendJson(200, loadFeedback());
  if (request.method === "GET" && request.url === "/config") {
    const config = loadConfig();
    return config ? sendJson(200, config) : sendJson(404, { error: "No config" });
  }
  if (request.method === "GET") {
    response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return response.end(page);
  }

  try {
    let body = "";
    for await (const chunk of request) body += chunk;
    const data = JSON.parse(body);
    if (request.url === "/config") return sendJson(200, saveConfig(data) ?? { saved: true });
    if (request.url === "/find-problems") return sendJson(200, await findProblems(data.plan, data.conversations));
    if (request.url === "/feedback") return sendJson(200, saveFeedback(data) ?? { saved: true });
    if (request.url === "/images") return sendJson(200, saveImage(data.data));
    if (request.url === "/review") return sendJson(200, await reviewPrompt(data.prompt, data.history));
    if (request.url === "/dummy") return sendJson(200, await makeDummyValues(data.labels));
    if (request.url === "/title") return sendJson(200, await makeTitle(data.text ?? data.prompt, data.kind));
    sendJson(200, await chat(data.plan, data.messages, data.collected, data.tone, data.instructions ?? "", data.startId, data.story ?? []));
  } catch (error) {
    sendJson(502, { error: error instanceof Error ? error.message : String(error) });
  }
}).listen(PORT, "127.0.0.1", () => console.log(`Open http://localhost:${PORT}`));

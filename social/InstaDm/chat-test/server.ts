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
        conversation: z.number().int().describe("Number of the conversation it comes from, 0 when it spans several"),
        quote: z.string().describe("A bot message copied exactly from that conversation, the one the finding is about. Empty when it is about the conversation or the strategy as a whole"),
        level: z.enum(["strategy", "beat", "block", "message"]),
        goal: z.enum(["value", "conversion", "qualification"]),
        problem: z.string().describe("What is suboptimal, 15 words max"),
        fix: z.string().describe("The change to make, naming the beat or block number, 20 words max"),
        value: z.string().describe("What the fix improves for the farmer or for us, 15 words max"),
      }),
    )
    .describe("At most 3, the biggest impact only. Value findings first, then conversion, then qualification"),
});

const InsightsSchema = z.object({
  insights: z
    .array(
      z.object({
        goal: z.enum(["value", "conversion", "qualification"]),
        problem: z.string().describe("A pattern across conversations, 15 words max"),
        fix: z.string().describe("The change to make, naming the beat or block, 20 words max"),
        value: z.string().describe("What the fix improves for the farmer or for us, 15 words max"),
      }),
    )
    .describe("At most 3. Value first, then conversion, then qualification. Only patterns that repeat or matter most"),
});

const reviewStatus = { running: false, done: 0, total: 0 };

function reviewContext(config: NonNullable<ReturnType<typeof loadConfig>>) {
  const beatTitle = (id?: string) => config.story?.find((beat) => beat.id === id)?.title;
  const storyText = (config.story ?? []).map((beat, index) => `${index + 1}. ${beat.title}. The farmer wonders: ${beat.question}. We show: ${beat.show}.`).join("\n");
  const planText = config.plan.map((block, index) => `### Block ${index + 1}: ${block.title}${beatTitle(block.beat) ? ` (beat: ${beatTitle(block.beat)})` : ""}\n${block.prompt}`).join("\n\n");
  return `Goals, in this order:
1. Value: the farmer gets real value. Numbers make sense, help fits their farm, nothing confusing or wrong.
2. Conversion: good fits book a call.
3. Qualification: we tell good fits from poor fits.

Story:
${storyText || "(none yet)"}

Plan:
${planText}`;
}

// Streamed: high effort thinking can outgrow a plain request.
async function askForJson<T>(system: string, content: string, schema: z.ZodType<T>) {
  const stream = client.beta.messages.stream({
    model: CHAT_MODEL,
    max_tokens: 64000,
    system,
    messages: [{ role: "user", content }],
    output_config: { effort: "high", format: zodOutputFormat(schema) },
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
  });
  const message = await stream.finalMessage();
  if (message.stop_reason !== "end_turn") throw new Error(`Review stopped: ${message.stop_reason}`);
  return schema.parse(JSON.parse(message.content.flatMap((block) => (block.type === "text" ? [block.text] : [])).join("")));
}

// The chat bubbles around the flagged message: 4 before, 1 after.
function excerptAround(messages: { role: string; content: string }[], quote: string) {
  const parts = messages
    .filter((message) => message.role !== "profit")
    .flatMap((message) => (message.role === "user" ? [{ role: "user", text: message.content }] : message.content.split("\n\n").filter((part) => part.trim() && part.trim() !== "[pause]").map((text) => ({ role: "assistant", text }))));
  const index = quote ? parts.findIndex((part) => part.text === quote) : parts.length - 1;
  return parts.slice(Math.max(0, index - 4), index + 2);
}

const PlanChangeSchema = z.object({ edits: z.array(z.object({ block: z.number().int(), find: z.string(), replace: z.string() })) });

// The exact prompt edits that would apply a problem's fix; cached on the problem.
async function writePlanChange(problemId: string) {
  const config = loadConfig();
  const problem = loadFeedback().problems.find((candidate: { id: string }) => candidate.id === problemId);
  if (!config || !problem) throw new Error("No problem");
  const { edits } = await askForJson(
    `You turn a proposed fix into exact edits of the chatbot plan below. Smallest edits that do the job.
For each edit: block number, find (text copied exactly from that block's prompt; empty to add at the end) and replace (the new text).

${reviewContext(config)}`,
    `Problem: ${problem.problem ?? problem.note}\nFix: ${problem.fix ?? ""}`,
    PlanChangeSchema,
  );
  const planChange = edits.filter((edit) => edit.block >= 1 && edit.block <= config.plan.length);
  const updated = { ...loadFeedback().problems.find((candidate: { id: string }) => candidate.id === problemId), planChange };
  saveFeedback({ reviewed: {}, problems: [updated] });
  return updated;
}

const AfterSchema = z.object({ after: z.array(z.object({ role: z.enum(["farmer", "bot"]), text: z.string() })) });

// Rewrites the flagged excerpt as the farmer would live it once the fix is in; cached on the problem.
async function writeAfter(problemId: string, before: { role: string; text: string }[]) {
  const config = loadConfig();
  const problem = loadFeedback().problems.find((candidate: { id: string }) => candidate.id === problemId);
  if (!config || !problem) throw new Error("No problem");
  const { after } = await askForJson(
    `You show how a chatbot conversation with a small tomato grower would go once a proposed fix is applied to the plan below.
Rewrite the excerpt: same farmer, same facts, the bot follows the fixed plan. Keep the farmer's replies as close to the original as the change allows.
One item per chat bubble. Same length as the excerpt, give or take a few bubbles. No [pause] lines.

${reviewContext(config)}`,
    `Excerpt:\n${before.map((part) => `${part.role === "user" ? "Farmer" : "Bot"}: ${part.text}`).join("\n")}\n\nProblem: ${problem.problem ?? problem.note}\nFix: ${problem.fix ?? ""}`,
    AfterSchema,
  );
  const updated = { ...loadFeedback().problems.find((candidate: { id: string }) => candidate.id === problemId), after };
  saveFeedback({ reviewed: {}, problems: [updated] });
  return updated;
}

// Claude reviews each conversation not reviewed yet, one at a time: flags what's suboptimal, then marks it reviewed.
// At the end, it reads this run's flags for patterns across conversations.
async function runReview(everything: boolean) {
  const config = loadConfig();
  if (!config || reviewStatus.running) return;
  const ownUsernames = (process.env.ALLOWED_USERNAMES ?? "").split(",").map((name) => name.trim().toLowerCase());
  const reviewed = loadFeedback().reviewed;
  const pending = (await listConversations())
    .filter((grower) => !ownUsernames.includes(grower.username))
    .flatMap((grower) => grower.conversations.map((conversation) => ({ grower, conversation, key: `${grower.contactId}|${conversation.startedAt}` })))
    .filter(({ conversation, key }) => everything || (conversation.messages.at(-1)?.at ?? "") > (reviewed[key] ?? ""));
  Object.assign(reviewStatus, { running: true, done: 0, total: pending.length });
  const context = reviewContext(config);
  const notes: string[] = [];
  try {
    for (const { grower, conversation, key } of pending) {
      try {
        const alreadyFlagged = loadFeedback().problems.map((problem: { note: string }) => `- ${problem.note}`).join("\n");
        const transcript = conversation.messages.filter((message) => message.role !== "profit").map((message) => `${message.role === "user" ? "Farmer" : "Bot"}: ${message.content}`).join("\n");
        const { findings } = await askForJson(
          `You review an Instagram DM conversation between a chatbot and a small tomato grower, run from the plan below.
Flag the 3 most suboptimal things at most, at any level: strategy (the overall approach), beat (a part of the story), block (one step of the plan) or message (one sent message).
For each, point to the bot message when there is one and propose a concrete fix. [pause] lines are never sent to the farmer: ignore them.
Don't repeat what is already flagged.

${context}

Already flagged:
${alreadyFlagged || "(nothing)"}`,
          transcript,
          FindingsSchema,
        );
        const parts = conversation.messages.flatMap((message) => (message.role === "assistant" ? message.content.split("\n\n") : []));
        const feedback = loadFeedback();
        const now = new Date().toISOString();
        const added: { id: string; quote: string }[] = [];
        for (const finding of findings) {
          const note = `✨ ${finding.goal} · ${finding.level}: ${finding.problem}`;
          notes.push(`${note} Fix: ${finding.fix}`);
          const quote = parts.find((part) => finding.quote.trim() && part.includes(finding.quote.trim())) ?? "";
          const id = randomUUID();
          added.push({ id, quote });
          feedback.problems.push({ id, key, contactId: grower.contactId, quote, note, problem: finding.problem, fix: finding.fix, value: finding.value, goal: finding.goal, level: finding.level, createdAt: now });
        }
        feedback.reviewed[key] = now;
        saveFeedback(feedback);
        for (const { id, quote } of added) {
          await writeAfter(id, excerptAround(conversation.messages, quote)).catch((error) => console.error(`after ${id} failed: ${error instanceof Error ? error.message : error}`));
        }
      } catch (error) {
        console.error(`review ${key} failed: ${error instanceof Error ? error.message : error}`);
      }
      reviewStatus.done++;
    }
    if (notes.length > 1) {
      const { insights } = await askForJson(
        `You read the flags just raised on several Instagram DM conversations with tomato growers. Find the patterns that repeat across conversations and what to change first.\n\n${context}`,
        notes.join("\n"),
        InsightsSchema,
      );
      const feedback = loadFeedback();
      for (const insight of insights) feedback.problems.push({ id: randomUUID(), key: "", contactId: "", quote: "", note: `💡 ${insight.goal} · insight: ${insight.problem}`, problem: insight.problem, fix: insight.fix, value: insight.value, goal: insight.goal, level: "insight", createdAt: new Date().toISOString() });
      saveFeedback(feedback);
    }
  } catch (error) {
    console.error(`review insights failed: ${error instanceof Error ? error.message : error}`);
  } finally {
    reviewStatus.running = false;
  }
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
  if (request.method === "GET" && request.url === "/feedback") return sendJson(200, { ...loadFeedback(), status: reviewStatus });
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
    if (request.url === "/find-problems") {
      void runReview(Boolean(data.everything));
      return sendJson(200, { started: true });
    }
    if (request.url === "/problem-plan-change") return sendJson(200, await writePlanChange(data.id));
    if (request.url === "/problem-after") return sendJson(200, await writeAfter(data.id, data.before));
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

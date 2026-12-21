import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import type { IncomingHttpHeaders } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Beat, Block } from "./server.ts";

type Config = { plan: Block[]; tone: string; instructions: string; story?: Beat[]; notes?: string };
type Message = { role: "user" | "assistant"; content: string };
type Collected = Record<string, string>;
type StoredMessage = Message & { at: string; step?: number | null };
type Conversation = { startedAt: string; completedAt?: string; humanSteppedAt?: string; messages: StoredMessage[]; collected: Collected };
type Grower = { account?: string; username: string; firstName?: string; lastName?: string; conversations: Conversation[] };
type LegacyConversation = { messages: Message[]; collected: Collected };
type LinkButton = { caption: string; url: string };
type Turn = { replies: string[]; quickReplies: string[]; linkButtons: LinkButton[]; step: number | null; collected: Collected; humanStepped?: boolean };
export type RunChat = (config: Config, messages: Message[], collected: Collected) => Promise<Turn>;
type Inbound = { account?: string; contact_id?: string | number; ig_username?: string; name?: string; text?: string; trigger?: string };

// One entry per ManyChat account. The External Request body names it in "account"; none means orisha.
const ACCOUNTS: Record<string, { apiKey?: string; quickReplyFlow?: string }> = {
  orisha: { apiKey: process.env.MANYCHAT_API_KEY, quickReplyFlow: "content20261125165345_480225" },
  gfm: { apiKey: process.env.MANYCHAT_API_KEY_GFM, quickReplyFlow: process.env.MANYCHAT_QUICK_REPLY_FLOW_GFM },
};
// Orisha contacts keep their bare id as key, so older stored conversations still match.
const growerKey = (account: string, contactId: string) => (account === "orisha" ? contactId : `${account}:${contactId}`);
const accountOf = (key: string) => (key.includes(":") ? key.split(":")[0] : "orisha");
const contactOf = (key: string) => key.split(":").at(-1)!;

const OPENING = "(The farmer just commented PROFIT.)";
const LEGACY_OPENING = "(The farmer just commented PROFIT. Start at the first step and send only that step's messages.)";
const FOLLOW_UP_WINDOW = 24 * 60 * 60 * 1000;
const here = path.dirname(fileURLToPath(import.meta.url));
const dataDirectory = path.join(here, "data");
const configFile = path.join(dataDirectory, "config.json");
const conversationsFile = path.join(dataDirectory, "conversations.json");
const latestRun = new Map<string, number>();

function readJson<T>(file: string, fallback: T): T {
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : fallback;
}

function writeJson(file: string, value: unknown) {
  mkdirSync(dataDirectory, { recursive: true });
  writeFileSync(file, JSON.stringify(value, null, 2));
}

export function loadConfig() {
  return readJson<Config | null>(configFile, null);
}

// Draft: what the editor and DM review edit; the live bot reads config.json, updated on publish.
const draftFile = path.join(dataDirectory, "draft.json");

export function loadDraft() {
  return readJson<Config | null>(draftFile, null) ?? loadConfig();
}

export function saveDraft(config: Config) {
  writeJson(draftFile, config);
}

export function publishDraft() {
  const draft = loadDraft();
  if (draft) saveConfig(draft);
}

// Plan history: the live config before a publish, kept at most every 10 min.
const planHistoryDirectory = path.join(dataDirectory, "plan-history");
const planHistoryGapMs = 10 * 60 * 1000;

function snapshotPlan() {
  if (!existsSync(configFile)) return;
  mkdirSync(planHistoryDirectory, { recursive: true });
  const newest = readdirSync(planHistoryDirectory).sort().at(-1);
  if (newest && Date.now() - statSync(path.join(planHistoryDirectory, newest)).mtimeMs < planHistoryGapMs) return;
  copyFileSync(configFile, path.join(planHistoryDirectory, `${new Date().toISOString().replace(/[:.]/g, "-")}.json`));
}

export function saveConfig(config: Config) {
  snapshotPlan();
  writeJson(configFile, config);
}

// Conversation review: when each conversation was last reviewed, and the problems flagged in them.
const feedbackFile = path.join(dataDirectory, "feedback.json");

export function loadFeedback(): Feedback {
  return readJson<Feedback>(feedbackFile, { reviewed: {}, problems: [] });
}

type Feedback = { reviewed: Record<string, string>; problems: { id: string }[] };

// Merges with the stored copy: a tab saving an older copy keeps flags the review added meanwhile.
export function saveFeedback(feedback: Feedback) {
  const stored: Feedback = loadFeedback();
  const sent = new Set(feedback.problems.map((problem) => problem.id));
  const reviewed = { ...stored.reviewed };
  for (const [key, at] of Object.entries(feedback.reviewed)) if (at > (reviewed[key] ?? "")) reviewed[key] = at;
  writeJson(feedbackFile, { reviewed, problems: [...stored.problems.filter((problem) => !sent.has(problem.id)), ...feedback.problems] });
}

function loadGrowers() {
  const stored = readJson<Record<string, Grower | LegacyConversation>>(conversationsFile, {});
  return Object.fromEntries(
    Object.entries(stored).map(([contactId, entry]) => [
      contactId,
      "conversations" in entry
        ? entry
        : { username: "", conversations: [{ startedAt: "", messages: entry.messages.map((message) => ({ ...message, at: "" })), collected: entry.collected }] },
    ]),
  ) as Record<string, Grower>;
}

async function fetchProfile(key: string) {
  const baseUrl = process.env.MANYCHAT_API_URL ?? "https://api.manychat.com";
  const response = await fetch(`${baseUrl}/fb/subscriber/getInfo?subscriber_id=${contactOf(key)}`, {
    headers: { Authorization: `Bearer ${ACCOUNTS[accountOf(key)].apiKey}` },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const { data } = await response.json();
  return { firstName: data.first_name ?? "", lastName: data.last_name ?? "", username: data.ig_username ?? "", lastText: (data.last_input_text ?? "") as string, liveChatUrl: (data.live_chat_url ?? "") as string };
}

// Visible part: from the PROFIT comment until 24 hours after the turn that completed the plan.
export async function listConversations() {
  const growers = loadGrowers();
  const missing = Object.entries(growers).filter(([, grower]) => grower.firstName === undefined);
  for (const [contactId, grower] of missing) {
    try {
      const profile = await fetchProfile(contactId);
      Object.assign(grower, { firstName: profile.firstName, lastName: profile.lastName, username: grower.username || profile.username });
    } catch (error) {
      console.error(`profile ${contactId}: ${error instanceof Error ? error.message : error}`);
    }
  }
  if (missing.length) {
    const latest = loadGrowers();
    for (const [contactId, grower] of missing) if (latest[contactId]) Object.assign(latest[contactId], { firstName: grower.firstName, lastName: grower.lastName, username: grower.username });
    writeJson(conversationsFile, latest);
  }
  return Object.entries(growers)
    .map(([contactId, grower]) => {
      const conversations = grower.conversations
        .map((conversation) => {
          const endIndex = conversation.messages.findIndex((message) => message.role === "assistant" && message.step === 0);
          const completedAt = conversation.messages[endIndex]?.at;
          const cutoff = completedAt ? new Date(Date.parse(completedAt) + FOLLOW_UP_WINDOW).toISOString() : "";
          const visible =
            endIndex === -1
              ? conversation.messages
              : conversation.messages.filter((message, index) => index <= endIndex || (cutoff && message.at <= cutoff));
          return {
            startedAt: conversation.startedAt,
            completedAt,
            stopped: Boolean(conversation.humanSteppedAt),
            status: endIndex === -1 ? "in progress" : "completed",
            collected: conversation.collected,
            messages: visible.map((message) =>
              message.role === "user" && (message.content === OPENING || message.content === LEGACY_OPENING)
                ? { role: "profit", content: "", at: message.at }
                : { role: message.role, content: message.content, at: message.at, step: message.step },
            ),
          };
        })
        .reverse();
      const lastActivity = conversations.flatMap((conversation) => conversation.messages.map((message) => message.at)).sort().at(-1) ?? "";
      return { contactId, account: accountOf(contactId), username: grower.username, firstName: grower.firstName ?? "", lastName: grower.lastName ?? "", lastActivity, conversations };
    })
    .sort((first, second) => second.lastActivity.localeCompare(first.lastActivity));
}

export function isAuthorized(headers: IncomingHttpHeaders) {
  const secret = process.env.MANYCHAT_REQUEST_SECRET;
  return Boolean(secret) && headers["x-orisha-secret"] === secret;
}

function delayBefore(previousMessage: string) {
  return Math.min(4000, Math.max(1200, 800 + 40 * previousMessage.length));
}

// A reply that is exactly "[pause]" sends nothing and holds the next message longer.
const PAUSE_MS = 5000;
const isPause = (text: string) => text.trim() === "[pause]";

// A reply like "[image: name]" becomes that image, found by name in the plan.
function imageUrl(text: string, config: Config) {
  const name = /^\[image:\s*(.+?)\s*\]$/.exec(text.trim())?.[1];
  const image = name && config.plan.flatMap((block) => block.images ?? []).find((candidate) => candidate.name === name);
  return image ? `${process.env.PUBLIC_URL ?? "https://172-105-6-173.ip.linodeusercontent.com"}${image.url}` : null;
}

function buildContent(texts: string[], quickReplies: string[], linkButtons: LinkButton[], config: Config, quickReplyFlow: string) {
  return {
    messages: texts.map((text) => {
      const url = imageUrl(text, config);
      return url ? { type: "image", url } : { type: "text", text, buttons: linkButtons.map((button) => ({ type: "url", ...button })) };
    }),
    actions: [],
    // The flow's External Request forwards the tapped caption to /ig-inbound.
    quick_replies: quickReplies.map((caption) => ({ type: "flow", caption, target: quickReplyFlow })),
  };
}

async function sendMessage(key: string, text: string, quickReplies: string[], linkButtons: LinkButton[], config: Config) {
  const baseUrl = process.env.MANYCHAT_API_URL ?? "https://api.manychat.com";
  const account = ACCOUNTS[accountOf(key)];
  const content = { type: "instagram", ...buildContent([text], quickReplies, linkButtons, config, account.quickReplyFlow ?? "") };
  const response = await fetch(`${baseUrl}/fb/sending/sendContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${account.apiKey}` },
    body: JSON.stringify({ subscriber_id: Number(contactOf(key)), data: { version: "v2", content } }),
  });
  if (response.ok) return;
  const body = await response.text();
  let reason = body;
  try {
    const parsed = JSON.parse(body);
    reason = `${parsed.message}${parsed.code ? ` (code ${parsed.code})` : ""}${parsed.details ? ` ${JSON.stringify(parsed.details)}` : ""}`;
  } catch {}
  throw new Error(`HTTP ${response.status}: ${reason}`);
}

function logTurn(username: string, text: string, before: Collected, turn: Turn, config: Config, quickReplies: string[], status: string) {
  const captured = Object.entries(turn.collected).filter(([field, value]) => before[field] !== value);
  const step = turn.step ? `${turn.step} (${config.plan[turn.step - 1]?.title})` : "complete";
  console.log(
    [
      `ig-turn @${username}`,
      `  in: ${text}`,
      `  captured: ${captured.map(([field, value]) => `${field} = ${value}`).join("; ") || "nothing new"}`,
      `  all captured: ${JSON.stringify(turn.collected)}`,
      `  step: ${step}`,
      ...turn.replies.map((reply, index) => `  out ${index + 1}: ${reply}`),
      `  quick replies: ${quickReplies.join(" | ") || "none"}`,
      `  manychat: ${status}`,
    ].join("\n"),
  );
}

// profit_comment arrives after the farmer taps the comment reply's button, so the DM window is open.
// Posts each farmer chat to Slack once: when the plan ends, or after an hour of silence.
const SLACK_IDLE = 60 * 60 * 1000;
const reportsFile = path.join(dataDirectory, "slack-reports.json");

async function reportConversations() {
  const ownUsernames = (process.env.ALLOWED_USERNAMES ?? "").split(",").map((name) => name.trim().toLowerCase());
  const reported = readJson<string[]>(reportsFile, []);
  for (const [key, grower] of Object.entries(loadGrowers())) {
    if (ownUsernames.includes(grower.username)) continue;
    for (const conversation of grower.conversations) {
      const id = `${key}|${conversation.startedAt}`;
      const lastAt = conversation.messages.at(-1)?.at ?? conversation.startedAt;
      if (reported.includes(id) || (!conversation.completedAt && Date.now() - Date.parse(lastAt) < SLACK_IDLE)) continue;
      const profile = await fetchProfile(key).catch(() => null);
      const name = [profile?.firstName, profile?.lastName].filter(Boolean).join(" ") || "No name";
      const minutes = Math.max(1, Math.round((Date.parse(conversation.completedAt ?? lastAt) - Date.parse(conversation.startedAt)) / 60000));
      const text = [
        `💬 New DM chat · ${accountOf(key) === "gfm" ? "GFM" : "Orisha"}`,
        `Who: ${name} (@${grower.username})`,
        `End of plan: ${conversation.completedAt ? "✅ reached" : "❌ not reached"}`,
        `Duration: ${minutes} min`,
      ].join("\n");
      const response = await fetch(process.env.SLACK_WEBHOOK_URL!, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
      if (!response.ok) return console.error(`slack report failed: ${response.status}`);
      reported.push(id);
      writeJson(reportsFile, reported);
    }
  }
}

if (process.env.SLACK_WEBHOOK_URL) {
  // Chats from before this feature count as already reported.
  if (!existsSync(reportsFile)) writeJson(reportsFile, Object.entries(loadGrowers()).flatMap(([key, grower]) => grower.conversations.map((conversation) => `${key}|${conversation.startedAt}`)));
  setInterval(() => reportConversations().catch((error) => console.error("slack report failed:", error)), 60 * 1000);
}

// Phil checks that a person really wrote to the farmer.
const PHIL_SLACK_ID = "U03GS6BQD5G";

async function handOverToHuman(contactId: string, username: string) {
  const growers = loadGrowers();
  const conversation = growers[contactId].conversations.at(-1)!;
  conversation.humanSteppedAt = new Date().toISOString();
  writeJson(conversationsFile, growers);
  console.log(`ig-inbound: @${username} bot stopped, a human seems to have stepped in`);
  if (!process.env.SLACK_WEBHOOK_URL) return;
  const liveChatUrl = (await fetchProfile(contactId).catch(() => null))?.liveChatUrl;
  const name = liveChatUrl ? `<${liveChatUrl}|@${username}>` : `@${username}`;
  await fetch(process.env.SLACK_WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: `🙋 Bot stopped for ${name}, validate a human stepped in. <@${PHIL_SLACK_ID}>` }),
  }).catch((error) => console.error("slack handover failed:", error));
}

// Stays stopped until the next PROFIT, which starts a new conversation.
export function stopBot(contactId: string) {
  const growers = loadGrowers();
  const conversation = growers[contactId]?.conversations.at(-1);
  if (!conversation) throw new Error("No conversation");
  conversation.humanSteppedAt = new Date().toISOString();
  writeJson(conversationsFile, growers);
  latestRun.set(contactId, (latestRun.get(contactId) ?? 0) + 1); // cancels a reply in progress
}

export async function receiveInbound(inbound: Inbound, runChat: RunChat) {
  if (inbound.contact_id === undefined) return console.log("ig-inbound: no contact_id");
  const account = inbound.account ?? "orisha";
  if (!ACCOUNTS[account]?.apiKey) return console.log(`ig-inbound: unknown or unconfigured account ${account}`);
  const contactId = growerKey(account, String(inbound.contact_id));
  const username = (inbound.ig_username ?? "").replace(/^@/, "").toLowerCase();
  const config = readJson<Config | null>(configFile, null);
  if (!config) return console.log("ig-inbound: no plan saved yet, press 'Use for ManyChat' in the app");

  const run = (latestRun.get(contactId) ?? 0) + 1;
  latestRun.set(contactId, run);
  const growers = loadGrowers();
  const opening = inbound.trigger === "profit_comment";
  // Without "text" in the body, read it from ManyChat: a multi-line text breaks ManyChat's JSON body.
  const text = opening ? OPENING : (inbound.text ?? (await fetchProfile(contactId).catch(() => null))?.lastText)?.trim();
  if (!text) return;
  if (!opening && !growers[contactId]) return console.log(`ig-inbound: ignored ${contactId}, no conversation`);
  const now = new Date().toISOString();
  const grower = growers[contactId] ?? { account, username, conversations: [] };
  grower.username = username;
  if (opening) grower.conversations.push({ startedAt: now, messages: [], collected: {} });
  const conversation = grower.conversations[grower.conversations.length - 1];
  if (conversation.humanSteppedAt) return console.log(`ig-inbound: @${username} ignored, a human took over`);
  conversation.messages.push({ role: "user", content: text, at: now });
  growers[contactId] = grower;
  writeJson(conversationsFile, growers);

  const before = { ...conversation.collected };
  let turn: Turn;
  try {
    const messages = conversation.messages.map(({ role, content }) => ({ role, content }));
    turn = await runChat(config, messages, conversation.collected);
  } catch (error) {
    return console.error(`ig-inbound: @${username} Claude failed: ${error instanceof Error ? error.message : error}`);
  }
  if (latestRun.get(contactId) !== run) return;
  if (turn.humanStepped) return handOverToHuman(contactId, username);
  const latest = loadGrowers();
  const answeredAt = new Date().toISOString();
  const latestConversations = latest[contactId]?.conversations ?? grower.conversations;
  latestConversations[latestConversations.length - 1] = {
    ...conversation,
    completedAt: conversation.completedAt ?? (turn.step === 0 ? answeredAt : undefined),
    messages: [...conversation.messages, { role: "assistant", content: turn.replies.join("\n\n"), at: answeredAt, step: turn.step }],
    collected: turn.collected,
  };
  latest[contactId] = { account, username, conversations: latestConversations };
  writeJson(conversationsFile, latest);

  const quickReplies = turn.quickReplies;
  let sent = 0;
  let status = "";
  try {
    const replies: string[] = [];
    const pausedBefore = new Set<number>();
    for (const reply of turn.replies) {
      if (isPause(reply)) pausedBefore.add(replies.length);
      else replies.push(reply);
    }
    for (const [index, reply] of replies.entries()) {
      if (index > 0) await new Promise((resolve) => setTimeout(resolve, delayBefore(replies[index - 1]) + (pausedBefore.has(index) ? PAUSE_MS : 0)));
      if (latestRun.get(contactId) !== run) {
        status = `CANCELLED by a newer message, ${sent} sent`;
        break;
      }
      const isLast = index === replies.length - 1;
      await sendMessage(contactId, reply, isLast ? quickReplies : [], isLast ? turn.linkButtons : [], config);
      sent++;
    }
    status ||= `SUCCEEDED, ${sent} sent`;
  } catch (error) {
    status = `FAILED after ${sent} sent: ${error instanceof Error ? error.message : error}`;
  }
  logTurn(username, text, before, turn, config, quickReplies, status);
  return status;
}

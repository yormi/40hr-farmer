// Idea capture: page + ideas in SQLite. Caddy handles HTTPS. No login: the address holds a secret code.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";

const database = new DatabaseSync(process.env.DATABASE ?? "data/ideas.db");
database.exec("CREATE TABLE IF NOT EXISTS ideas (id TEXT PRIMARY KEY, text TEXT NOT NULL, added TEXT NOT NULL, createdAt INTEGER NOT NULL, title TEXT, spark TEXT)");
const FILES = Object.fromEntries([["", "index.html", "text/html; charset=utf-8"], ["manifest.json", "manifest.json", "application/manifest+json"], ["icon-192.png", "icon-192.png", "image/png"], ["icon-512.png", "icon-512.png", "image/png"]]
  .map(([path, file, type]) => [path, { type, content: readFileSync(new URL(file, import.meta.url)) }]));

const BASE = new URL(process.env.CAPTURE_URL).pathname; // /capture/<code>/

async function addTitle(id, text) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model: "claude-haiku-5-5", max_tokens: 1000,
      messages: [{ role: "user", content: 'Turn this dictated post idea from a greenhouse tomato grower into JSON {"title": "<6 words max, no date>", "spark": "<one line, his own words>"}. Same language as the idea. Reply with only the JSON. Idea:\n' + text }],
    }),
  });
  const reply = await response.json();
  if (!response.ok) throw new Error(JSON.stringify(reply));
  const answer = reply.content.filter((block) => block.type === "text").map((block) => block.text).join("");
  const { title, spark } = JSON.parse(answer.match(/\{[\s\S]*\}/)[0]);
  database.prepare("UPDATE ideas SET title = ?, spark = ? WHERE id = ?").run(String(title), String(spark ?? ""), id);
}

async function handle(request, response) {
  const send = (status, body) => response.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" }).end(JSON.stringify(body));
  const { pathname } = new URL(request.url, "http://localhost");
  const file = request.method === "GET" && pathname.startsWith(BASE) && FILES[pathname.slice(BASE.length)];
  if (file) return response.writeHead(200, { "content-type": file.type, "cache-control": "no-cache" }).end(file.content);
  if (request.method === "GET" && pathname === BASE + "ideas") return send(200, database.prepare("SELECT * FROM ideas ORDER BY createdAt DESC").all());
  if (request.method === "POST" && pathname === BASE + "ideas") {
    // JSON only: blocks cross-site form posts.
    if (!request.headers["content-type"]?.startsWith("application/json")) return send(415, { error: "JSON only" });
    let body = "";
    for await (const chunk of request) { body += chunk; if (body.length > 100_000) return send(413, { error: "Too long" }); }
    const idea = JSON.parse(body);
    if (!idea.text?.trim() || !idea.added) return send(400, { error: "text and added required" });
    const id = randomUUID();
    database.prepare("INSERT INTO ideas VALUES (?, ?, ?, ?, ?, ?)").run(id, idea.text.trim(), idea.added, idea.createdAt ?? Date.now(), idea.title ?? null, idea.spark ?? null);
    if (!idea.title) addTitle(id, idea.text).catch((error) => console.error("title:", error.message));
    return send(201, { id });
  }
  if (request.method === "DELETE" && pathname.startsWith(BASE + "ideas/")) {
    database.prepare("DELETE FROM ideas WHERE id = ?").run(pathname.slice((BASE + "ideas/").length));
    return send(200, { ok: true });
  }
  send(404, { error: "Not found" });
}

createServer((request, response) => handle(request, response).catch((error) => {
  console.error(error);
  if (!response.headersSent) response.writeHead(500);
  response.end();
})).listen(8792, "127.0.0.1");

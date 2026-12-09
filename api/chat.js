// POST /api/chat
// Body: { messages: [{ role: "user" | "assistant", content: string }], mode?: "ask" | "page" }
// The opening question is fixed on the page, so `messages` starts with the visitor's first answer.
// Response: the reply as a plain-text stream. The X-Mode header says whether it is a question or the page.
// Nothing is stored here: the conversation lives in the visitor's browser.

import Anthropic from "@anthropic-ai/sdk";
import { PROMPT, PAGE_BRIEF, OPENING, MAX_ANSWERS } from "./prompt.js";

const MODEL = "claude-opus-5-5";
const MAX_ANSWER_CHARS = 4000;
const MAX_REPLY_CHARS = 3000;
const ALLOWED_ORIGINS = [/^https:\/\/(www\.)?curiosityoffice\.com$/, /^https:\/\/[a-z0-9-]+\.vercel\.app$/, /^http:\/\/localhost(:\d+)?$/];

const client = new Anthropic();

// Best-effort limit per server instance. It slows down a script, it does not stop a determined one:
// put a rate-limit rule in front of this route as well.
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 40;
}

function parse(body) {
  if (!body || !Array.isArray(body.messages) || body.messages.length === 0) return null;
  const messages = [];
  for (const [i, m] of body.messages.entries()) {
    const role = i % 2 === 0 ? "user" : "assistant";
    if (!m || m.role !== role || typeof m.content !== "string") return null;
    const content = m.content.trim();
    if (!content || content.length > (role === "user" ? MAX_ANSWER_CHARS : MAX_REPLY_CHARS)) return null;
    messages.push({ role, content });
  }
  if (messages.length % 2 === 0) return null; // must end on the visitor's answer
  const answers = (messages.length + 1) / 2;
  if (answers > MAX_ANSWERS) return null;
  const mode = body.mode === "page" || answers >= MAX_ANSWERS ? "page" : "ask";
  return { messages, answers, mode };
}

export default async function handler(req, res) {
  const origin = req.headers.origin;
  if (origin && !ALLOWED_ORIGINS.some((re) => re.test(origin))) return res.writeHead(403).end();
  if (req.method !== "POST") return res.writeHead(405, { Allow: "POST" }).end();

  const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "").split(",")[0].trim();
  if (limited(ip)) return res.writeHead(429).end();

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = null; } }
  const input = parse(body);
  if (!input) return res.writeHead(400).end();

  const pace = input.mode === "page"
    ? PAGE_BRIEF
    : `This was answer ${input.answers} of at most ${MAX_ANSWERS}. ${input.answers >= MAX_ANSWERS - 2 ? "You have room for one or two more questions; use them on what matters most for the page." : "Ask the next question."}`;

  try {
    const stream = client.beta.messages.stream({
      model: MODEL,
      max_tokens: input.mode === "page" ? 6000 : 3000,
      output_config: { effort: input.mode === "page" ? "medium" : "low" },
      // If a safety classifier declines the request, the API retries it on another model inside the same call.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: [{ type: "text", text: PROMPT }, { type: "text", text: pace }],
      messages: [
        { role: "user", content: "(The visitor opened the conversation on the site.)" },
        { role: "assistant", content: OPENING },
        ...input.messages,
      ],
    });

    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Mode": input.mode, "X-Accel-Buffering": "no" });
    };
    req.on("close", () => stream.abort());

    for await (const event of stream) {
      if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
        start();
        res.write(event.delta.text);
      }
    }
    const final = await stream.finalMessage();
    if (!started || final.stop_reason === "refusal") {
      if (!started) return res.writeHead(502).end();
    }
    res.end();
  } catch (err) {
    console.error("chat failed:", err?.status ?? "", err?.name ?? "", err?.message ?? "");
    if (res.headersSent) return res.end();
    if (err instanceof Anthropic.RateLimitError) return res.writeHead(429).end();
    if (err instanceof Anthropic.APIError) return res.writeHead(502).end();
    return res.writeHead(500).end();
  }
}

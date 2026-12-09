// Local preview: serves the page and /api/chat on http://localhost:3000.
// With credentials for the Claude API in the environment it calls the real function.
// Run with MOCK=1 to get canned replies instead and check the interface without spending anything.

import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".ico": "image/x-icon", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml", ".webmanifest": "application/manifest+json" };
const mock = process.env.MOCK === "1";
const handler = mock ? null : (await import("../api/chat.js")).default;

const QUESTIONS = [
  "Who exactly is it for? Not the segment. The last person who used it and was glad.",
  "You said the team pulls in several directions. What was the last thing you argued about?",
  "If you had to stop one of those tomorrow, which one, and who would be upset?",
];
const PAGE = "## What you told me\nYou are building a product that grew faster than the story about it. Customers ask for different things and the team says yes to most of them.\n\n## What doesn't add up\nYou say the product is for small teams, and the three examples you gave were all large companies.\n\nYou want focus, and nothing has been cut in a year.\n\n## The question under the question\nWho is this for when it can no longer be for everyone?\n\n## Where Rodion would start\n- What did the last customer who left expect that they did not get?\n- Which part of the roadmap would you defend to someone who doesn't work here?\n- What would you stop doing if nobody could see you stop?";

async function mockChat(req, res, body) {
  const answers = (body.messages.length + 1) / 2;
  if (process.env.MOCK_FAIL === "1") return res.writeHead(502).end();
  const page = body.mode === "page" || answers >= 8;
  const text = page ? PAGE : QUESTIONS[(answers - 1) % QUESTIONS.length];
  await new Promise((r) => setTimeout(r, 900));
  res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "X-Mode": page ? "page" : "ask" });
  for (const word of text.split(/(?<= )/)) { res.write(word); await new Promise((r) => setTimeout(r, 25)); }
  res.end();
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/api/chat") {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    try { req.body = JSON.parse(raw || "null"); } catch { req.body = null; }
    return mock ? mockChat(req, res, req.body) : handler(req, res);
  }
  const file = path.join(root, url.pathname === "/" ? "index.html" : url.pathname);
  if (!file.startsWith(root)) return res.writeHead(403).end();
  try {
    const data = await readFile(file);
    res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" }).end(data);
  } catch { res.writeHead(404).end(); }
}).listen(process.env.PORT || 3000, () => console.log(`http://localhost:${process.env.PORT || 3000}${mock ? " (mock replies)" : ""}`));

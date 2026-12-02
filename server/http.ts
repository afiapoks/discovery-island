/** SERVER ONLY. Turns an HTTP request into one service call, with tight limits. */
import type { IncomingMessage, ServerResponse } from "node:http";
import { maxChatBodyBytes as maxRequestBytes } from "../src/guide/chat.ts";
import type { GuideService } from "./service.ts";

function send(res: ServerResponse, status: number, json: object) {
  res.statusCode = status;
  res.setHeader("content-type", "application/json");
  res.setHeader("cache-control", "no-store");
  res.end(JSON.stringify(json));
}

/** Reads at most `max` bytes. Resolves undefined if the body is bigger. */
async function readBody(req: IncomingMessage, max: number) {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buffer.length;
    if (total > max) return undefined;
    chunks.push(buffer);
  }
  return Buffer.concat(chunks).toString("utf8");
}

/** Never rejects: any failure becomes one generic response. */
export async function handleGuideHttp(
  req: IncomingMessage,
  res: ServerResponse,
  service: GuideService,
): Promise<void> {
  try {
    await respond(req, res, service);
  } catch {
    try {
      if (!res.headersSent) send(res, 500, { ok: false, reason: "unavailable" });
      else res.end();
    } catch {
      // Nothing more can be done for this connection.
    }
  }
}

async function respond(
  req: IncomingMessage,
  res: ServerResponse,
  service: GuideService,
): Promise<void> {
  if (req.method !== "POST") {
    res.setHeader("allow", "POST");
    return send(res, 405, { ok: false, reason: "bad-request" });
  }
  // The media type must be exactly application/json, parameters after ";" allowed.
  const mediaType = String(req.headers["content-type"] ?? "")
    .split(";")[0]
    .trim()
    .toLowerCase();
  if (mediaType !== "application/json")
    return send(res, 415, { ok: false, reason: "bad-request" });
  const declared = Number(req.headers["content-length"]);
  if (Number.isFinite(declared) && declared > maxRequestBytes)
    return send(res, 413, { ok: false, reason: "bad-request" });
  let text: string | undefined;
  try {
    text = await readBody(req, maxRequestBytes);
  } catch {
    return send(res, 400, { ok: false, reason: "bad-request" });
  }
  if (text === undefined) return send(res, 413, { ok: false, reason: "bad-request" });
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return send(res, 400, { ok: false, reason: "bad-request" });
  }
  const result = await service.handle(body);
  send(res, result.status, result.json);
}

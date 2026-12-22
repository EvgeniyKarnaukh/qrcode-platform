// Cloudflare R2 (S3 API) and the token check for end-to-end tests, in memory.
// Tests can look inside (/__objects), add a file (PUT /__objects/<key>) and switch R2 off (/__down?on=1).
import { createHash } from "node:crypto";
import { createServer } from "node:http";

const objects = new Map();
let down = false;

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return Buffer.concat(chunks);
}

createServer(async (req, res) => {
  const { pathname, searchParams } = new URL(req.url, "http://localhost");
  const send = (status, body = "") => res.writeHead(status).end(body);
  const body = await readBody(req);

  if (pathname === "/__objects") return send(200, JSON.stringify([...objects.keys()]));
  if (pathname.startsWith("/__objects/")) {
    objects.set(pathname.slice("/__objects/".length), body);
    return send(200);
  }
  if (pathname === "/__down") {
    down = searchParams.get("on") === "1";
    return send(200);
  }
  if (pathname === "/user/tokens/verify") return send(200, JSON.stringify({ success: true, result: { id: "e2e-key-id" } }));

  if (down) return send(503);
  if (!req.headers.authorization?.startsWith("AWS4-HMAC-SHA256 Credential=e2e-key-id/")) return send(403);
  if (createHash("sha256").update(body).digest("hex") !== req.headers["x-amz-content-sha256"]) return send(400);
  if (!pathname.startsWith("/e2e-files/")) return send(404, "<Code>NoSuchBucket</Code>");
  const key = pathname.slice("/e2e-files/".length);
  if (req.method === "PUT") objects.set(key, body);
  else if (req.method === "DELETE") objects.delete(key);
  else if (objects.has(key)) return send(200, objects.get(key));
  else return send(404, "<Code>NoSuchKey</Code>");
  return send(200);
}).listen(12112);

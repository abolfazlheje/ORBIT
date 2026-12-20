import { json, sha256, clearCookie } from "../../_lib/auth.js";
export async function onRequestPost({ request, env }) {
  const raw = request.headers.get("Cookie") || "";
  const match = raw.match(/(?:^|;\\s*)orbit_session=([a-f0-9]{64})/);
  if (match && env.DB) await env.DB.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await sha256(match[1])).run();
  return json({ ok: true }, 200, { "set-cookie": clearCookie() });
}

import { json, currentUser, getSessionToken, digest, clearCookie } from "../_lib/auth.js";
export async function onRequestPost({ request, env }) {
  const token = request.headers.get("cookie")?.split(";").map(v => v.trim()).find(v => v.startsWith("orbit_session="))?.slice("orbit_session=".length);
  if (token && env.DB) await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await digest(token)).run();
  return json({ ok: true }, 200, { "set-cookie": clearCookie });
}

const encoder = new TextEncoder();
export const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers }
});
export const fail = (message, status = 400) => json({ ok: false, error: message }, status);
const cookieName = "orbit_session";
const bytesToB64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const b64ToBytes = value => Uint8Array.from(atob(value), c => c.charCodeAt(0));
const randomToken = (size = 32) => Array.from(crypto.getRandomValues(new Uint8Array(size)), b => b.toString(16).padStart(2, "0")).join("");
export const digest = async value => bytesToB64(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
export async function passwordHash(password, saltB64) {
  const salt = saltB64 ? b64ToBytes(saltB64) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 210000, hash: "SHA-256" }, key, 256);
  return { salt: bytesToB64(salt), hash: bytesToB64(bits) };
}
export const readJson = async request => {
  if (!request.headers.get("content-type")?.includes("application/json")) return null;
  try { return await request.json(); } catch { return null; }
};
export const cookie = (value, maxAge) => `${cookieName}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
export const clearCookie = `${cookieName}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
function getCookie(request, name) {
  const raw = request.headers.get("cookie") || "";
  const item = raw.split(";").map(v => v.trim()).find(v => v.startsWith(name + "="));
  return item ? item.slice(name.length + 1) : null;
}
export async function currentUser(request, env) {
  const token = getCookie(request, cookieName);
  if (!token || !env.DB) return null;
  const row = await env.DB.prepare("SELECT users.id, users.username, users.display_name, users.email, users.created_at, sessions.expires_at FROM sessions JOIN users ON users.id = sessions.user_id WHERE sessions.token_hash = ? AND sessions.expires_at > ?")
    .bind(await digest(token), new Date().toISOString()).first();
  return row || null;
}
export async function createSession(userId, env) {
  const token = randomToken();
  const expires = new Date(Date.now() + 1000 * 60 * 60 * 24 * 14).toISOString();
  await env.DB.prepare("INSERT INTO sessions (id, user_id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?)")
    .bind(crypto.randomUUID(), userId, await digest(token), expires, new Date().toISOString()).run();
  return token;
}
export const publicUser = user => ({ id: user.id, username: user.username, display_name: user.display_name, email: user.email });

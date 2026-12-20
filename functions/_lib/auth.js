const encoder = new TextEncoder();
const ITERATIONS = 310000;
const SESSION_DAYS = 7;

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers }
  });
}
export async function readBody(request) {
  try {
    const value = await request.json();
    return value && typeof value === "object" ? value : {};
  } catch { return {}; }
}
function toHex(bytes) {
  return [...new Uint8Array(bytes)].map(v => v.toString(16).padStart(2, "0")).join("");
}
function fromHex(hex) {
  return new Uint8Array((hex.match(/.{1,2}/g) || []).map(v => parseInt(v, 16)));
}
export async function hashPassword(password, saltHex) {
  const salt = saltHex ? fromHex(saltHex) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: ITERATIONS }, key, 256);
  return { salt: toHex(salt), hash: toHex(bits) };
}
export async function sha256(value) {
  return toHex(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
}
export function makeToken() {
  return toHex(crypto.getRandomValues(new Uint8Array(32)));
}
export function cookieOptions(maxAge) {
  return `orbit_session=${maxAge ? "" : ""}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}
export function sessionCookie(token, maxAge) {
  return `orbit_session=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}
export function clearCookie() {
  return "orbit_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0";
}
export async function createSession(db, userId) {
  const token = makeToken();
  const now = Math.floor(Date.now() / 1000);
  const maxAge = SESSION_DAYS * 86400;
  await db.prepare("INSERT INTO sessions (token_hash,user_id,expires_at,created_at) VALUES (?,?,?,?)")
    .bind(await sha256(token), userId, now + maxAge, now).run();
  return { token, maxAge };
}
export async function currentUser(request, db) {
  const raw = request.headers.get("Cookie") || "";
  const match = raw.match(/(?:^|;\\s*)orbit_session=([a-f0-9]{64})/);
  if (!match) return null;
  const now = Math.floor(Date.now() / 1000);
  return await db.prepare(`SELECT users.id, users.username, users.created_at
    FROM sessions JOIN users ON users.id=sessions.user_id
    WHERE sessions.token_hash=? AND sessions.expires_at>?`)
    .bind(await sha256(match[1]), now).first();
}
export const usernamePattern = /^[a-zA-Z0-9_]{3,20}$/;

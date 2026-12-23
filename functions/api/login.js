import { json, fail, readJson, passwordHash, createSession, cookie, publicUser, digest } from "../_lib/auth.js";
export async function onRequestPost({ request, env }) {
  if (!env.DB) return fail("پایگاه داده هنوز به پروژه متصل نشده است.", 503);
  const body = await readJson(request);
  if (!body) return fail("درخواست نامعتبر است.");
  const identity = String(body.identity || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (!identity || password.length > 128) return fail("نام کاربری یا رمز عبور را بررسی کنید.");
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const ipHash = await digest(ip);
  const now = new Date();
  const cutoff = new Date(now.getTime() - 15 * 60 * 1000).toISOString();
  const nowIso = now.toISOString();
  await env.DB.prepare("INSERT INTO login_attempts (ip_hash, window_started_at, attempts) VALUES (?, ?, 1) ON CONFLICT(ip_hash) DO UPDATE SET attempts = CASE WHEN window_started_at < ? THEN 1 ELSE attempts + 1 END, window_started_at = CASE WHEN window_started_at < ? THEN ? ELSE window_started_at END")
    .bind(ipHash, nowIso, cutoff, cutoff, nowIso).run();
  const throttle = await env.DB.prepare("SELECT attempts FROM login_attempts WHERE ip_hash = ?").bind(ipHash).first();
  if (throttle && throttle.attempts > 10) return fail("تلاش‌های ورود بیش از حد است. ۱۵ دقیقه دیگر دوباره امتحان کن.", 429);
  const user = await env.DB.prepare("SELECT id, username, display_name, email, password_hash, password_salt FROM users WHERE email = ? OR username = ?").bind(identity, identity).first();
  if (!user) return fail("اطلاعات ورود صحیح نیست.", 401);
  const check = await passwordHash(password, user.password_salt);
  if (check.hash !== user.password_hash) return fail("اطلاعات ورود صحیح نیست.", 401);
  await env.DB.prepare("DELETE FROM login_attempts WHERE ip_hash = ?").bind(ipHash).run();
  const token = await createSession(user.id, env);
  return json({ ok: true, user: publicUser(user) }, 200, { "set-cookie": cookie(token, 60 * 60 * 24 * 14) });
}

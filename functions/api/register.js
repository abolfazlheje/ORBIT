import { json, fail, readJson, passwordHash, createSession, cookie, publicUser } from "../_lib/auth.js";
export async function onRequestPost({ request, env }) {
  if (!env.DB) return fail("پایگاه داده هنوز به پروژه متصل نشده است.", 503);
  const body = await readJson(request);
  if (!body) return fail("درخواست نامعتبر است.");
  const username = String(body.username || "").trim().toLowerCase();
  const displayName = String(body.display_name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (!/^[a-z0-9_]{3,24}$/.test(username)) return fail("نام کاربری باید ۳ تا ۲۴ نویسه و شامل حروف انگلیسی، عدد یا _ باشد.");
  if (displayName.length < 2 || displayName.length > 40) return fail("نام نمایشی باید بین ۲ تا ۴۰ نویسه باشد.");
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("ایمیل معتبر وارد کنید.");
  if (password.length < 12 || password.length > 128) return fail("رمز عبور باید حداقل ۱۲ نویسه باشد.");
  const exists = await env.DB.prepare("SELECT id FROM users WHERE username = ? OR email = ?").bind(username, email).first();
  if (exists) return fail("این نام کاربری یا ایمیل قبلاً ثبت شده است.", 409);
  const id = crypto.randomUUID();
  const hashed = await passwordHash(password);
  const now = new Date().toISOString();
  try {
    await env.DB.prepare("INSERT INTO users (id, username, display_name, email, password_hash, password_salt, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .bind(id, username, displayName, email, hashed.hash, hashed.salt, now).run();
  } catch {
    return fail("ثبت‌نام انجام نشد؛ نام کاربری یا ایمیل ممکن است تکراری باشد.", 409);
  }
  const token = await createSession(id, env);
  return json({ ok: true, user: publicUser({ id, username, display_name: displayName, email }) }, 201, { "set-cookie": cookie(token, 60 * 60 * 24 * 14) });
}

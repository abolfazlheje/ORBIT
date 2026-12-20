import { json, readBody, hashPassword, createSession, sessionCookie, usernamePattern } from "../../_lib/auth.js";

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: "پایگاه‌داده هنوز به پروژه متصل نشده است." }, 503);
  const body = await readBody(request);
  const username = String(body.username || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  const accepted = body.acceptedRules === true;
  if (!usernamePattern.test(username)) return json({ error: "نام کاربری باید ۳ تا ۲۰ نویسه و فقط شامل حروف انگلیسی، عدد یا _ باشد." }, 400);
  if (email.length > 254 || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) return json({ error: "ایمیل معتبر وارد کن." }, 400);
  if (password.length < 12 || password.length > 128) return json({ error: "رمز عبور باید حداقل ۱۲ نویسه داشته باشد." }, 400);
  if (!accepted) return json({ error: "برای ادامه باید قوانین و نکات ایمنی را تأیید کنی." }, 400);
  const id = crypto.randomUUID();
  const now = Math.floor(Date.now() / 1000);
  const secret = await hashPassword(password);
  try {
    await env.DB.prepare("INSERT INTO users (id,username,email,password_salt,password_hash,created_at) VALUES (?,?,?,?,?,?)")
      .bind(id, username, email, secret.salt, secret.hash, now).run();
  } catch {
    return json({ error: "این نام کاربری یا ایمیل قبلاً ثبت شده است." }, 409);
  }
  const session = await createSession(env.DB, id);
  return json({ user: { id, username } }, 201, { "set-cookie": sessionCookie(session.token, session.maxAge) });
}

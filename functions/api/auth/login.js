import { json, readBody, hashPassword, createSession, sessionCookie } from "../../_lib/auth.js";

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: "پایگاه‌داده هنوز به پروژه متصل نشده است." }, 503);
  const body = await readBody(request);
  const login = String(body.login || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (!login || password.length > 128) return json({ error: "اطلاعات ورود درست نیست." }, 400);
  const user = await env.DB.prepare("SELECT id,username,password_salt,password_hash FROM users WHERE lower(email)=? OR lower(username)=?").bind(login, login).first();
  if (!user) return json({ error: "نام کاربری، ایمیل یا رمز عبور اشتباه است." }, 401);
  const candidate = await hashPassword(password, user.password_salt);
  if (candidate.hash !== user.password_hash) return json({ error: "نام کاربری، ایمیل یا رمز عبور اشتباه است." }, 401);
  const session = await createSession(env.DB, user.id);
  return json({ user: { id: user.id, username: user.username } }, 200, { "set-cookie": sessionCookie(session.token, session.maxAge) });
}

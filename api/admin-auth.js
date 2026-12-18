const crypto = require("crypto");
const COOKIE = "abs_owner_session";
const sign = (value, secret) => crypto.createHmac("sha256", secret).update(value).digest("hex");
function isValid(req) {
  const secret = process.env.ADMIN_PASSWORD;
  if (!secret) return false;
  const raw = (req.headers.cookie || "").split(";").map(x => x.trim()).find(x => x.startsWith(COOKIE + "="));
  if (!raw) return false;
  const token = decodeURIComponent(raw.slice(COOKIE.length + 1));
  const [payload, mac] = token.split(".");
  if (!payload || !mac) return false;
  const expected = sign(payload, secret);
  if (mac.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) return false;
  try { return JSON.parse(Buffer.from(payload, "base64url").toString()).exp > Date.now(); } catch { return false; }
}
module.exports = (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "GET") return res.status(200).json({ authenticated: isValid(req) });
  if (req.method === "DELETE") {
    res.setHeader("Set-Cookie", COOKIE + "=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0");
    return res.status(200).json({ ok: true });
  }
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  const owner = String(process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const secret = process.env.ADMIN_PASSWORD || "";
  if (!owner || !secret) return res.status(503).json({ error: "Admin login is not configured. Set ADMIN_EMAIL and ADMIN_PASSWORD in Vercel." });
  const a = Buffer.from(email), b = Buffer.from(owner);
  const emailOk = a.length === b.length && crypto.timingSafeEqual(a, b);
  const p = Buffer.from(password), q = Buffer.from(secret);
  const passwordOk = p.length === q.length && crypto.timingSafeEqual(p, q);
  if (!emailOk || !passwordOk) return res.status(401).json({ error: "Email or password is incorrect." });
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + 1000 * 60 * 60 * 12 })).toString("base64url");
  const token = payload + "." + sign(payload, secret);
  res.setHeader("Set-Cookie", COOKIE + "=" + encodeURIComponent(token) + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=43200");
  return res.status(200).json({ ok: true });
};
module.exports.isValid = isValid;

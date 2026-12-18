const { request } = require("../lib/supabase");
const WA_PHONE = "2347025980810";
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    const body = req.body || {};
    const items = Array.isArray(body.items) ? body.items.slice(0, 20) : [];
    if (!items.length) return res.status(400).json({ error: "Your enquiry has no items." });
    const safeItems = items.map(item => ({
      name: String(item.name || "").trim().slice(0,120),
      qty: Math.max(1, Math.min(20, Number(item.qty) || 1)),
      unit_price: Math.max(0, Number(item.unit_price) || 0)
    })).filter(item => item.name);
    if (!safeItems.length) return res.status(400).json({ error: "Please add valid products." });
    const total = safeItems.reduce((sum, item) => sum + item.qty * item.unit_price, 0);
    const type = String(body.enquiry_type || "WhatsApp enquiry").slice(0,40);
    await request("enquiries", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ items: safeItems, total, enquiry_type: type })
    }, true);
    return res.status(200).json({ ok: true, whatsapp: WA_PHONE });
  } catch (error) {
    return res.status(502).json({ error: error.message || "Could not save this enquiry. Please try again." });
  }
};

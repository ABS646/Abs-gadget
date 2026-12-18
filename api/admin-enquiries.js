const { request } = require("./_lib/supabase");
const isValid = require("./admin-auth").isValid;
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  if (!isValid(req)) return res.status(401).json({ error: "Please sign in again." });
  try {
    const enquiries = await request("enquiries?select=id,items,total,enquiry_type,created_at&order=created_at.desc&limit=200", {}, true);
    return res.status(200).json({ enquiries: enquiries || [] });
  } catch (error) {
    return res.status(502).json({ error: error.message || "Could not load enquiries." });
  }
};

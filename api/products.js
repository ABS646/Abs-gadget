const { request } = require("./_lib/supabase");
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Access-Control-Allow-Origin", "same-origin");
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  try {
    const rows = await request("products?select=id,name,category,condition,storage,price,battery_health,image_url,description,in_stock,created_at&order=created_at.desc");
    const products = (rows || []).map(p => ({
      id: p.id, name: p.name, category: p.category, condition: p.condition,
      storage: p.storage || "", price: Number(p.price), battery: p.battery_health || "",
      image: p.image_url || "", description: p.description || "", stock: p.in_stock !== false
    }));
    return res.status(200).json({ products });
  } catch (error) {
    return res.status(502).json({ error: error.message || "Could not load products." });
  }
};

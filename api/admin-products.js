const { request } = require("./_lib/supabase");
const isValid = require("./admin-auth").isValid;
const allowedCategories = new Set(["iPhones", "Samsung", "Laptops", "Accessories"]);
const allowedConditions = new Set(["Brand New", "UK Used"]);
function clean(body = {}) {
  const name = String(body.name || "").trim();
  const category = String(body.category || "");
  const condition = String(body.condition || "");
  const price = Number(body.price);
  if (!name || name.length > 120) throw new Error("Enter a product name (maximum 120 characters).");
  if (!allowedCategories.has(category)) throw new Error("Choose a valid product category.");
  if (!allowedConditions.has(condition)) throw new Error("Choose Brand New or UK Used.");
  if (!Number.isFinite(price) || price < 0 || price > 1000000000) throw new Error("Enter a valid price.");
  const image = String(body.image || "").trim();
  if (image && !/^https:\/\//i.test(image)) throw new Error("Product image must use a secure https:// URL.");
  return {
    name, category, condition, storage: String(body.storage || "").trim().slice(0,80),
    price, battery_health: String(body.battery || "").trim().slice(0,30),
    image_url: image || null, description: String(body.description || "").trim().slice(0,2000),
    in_stock: body.stock !== false
  };
}
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!isValid(req)) return res.status(401).json({ error: "Please sign in again." });
  try {
    if (req.method === "GET") {
      const rows = await request("products?select=id,name,category,condition,storage,price,battery_health,image_url,description,in_stock,created_at&order=created_at.desc", {}, true);
      return res.status(200).json({ products: rows || [] });
    }
    if (req.method === "POST") {
      const row = clean(req.body);
      const rows = await request("products?select=id,name,category,condition,storage,price,battery_health,image_url,description,in_stock,created_at", {
        method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify(row)
      }, true);
      return res.status(201).json({ product: rows?.[0] });
    }
    const id = String(req.query?.id || "").trim();
    if (!id || !/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ error: "A valid product ID is required." });
    if (req.method === "PATCH") {
      const row = clean(req.body);
      const rows = await request("products?id=eq." + encodeURIComponent(id) + "&select=id,name,category,condition,storage,price,battery_health,image_url,description,in_stock,created_at", {
        method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify(row)
      }, true);
      if (!rows?.length) return res.status(404).json({ error: "Product not found." });
      return res.status(200).json({ product: rows[0] });
    }
    if (req.method === "DELETE") {
      await request("products?id=eq." + encodeURIComponent(id), { method: "DELETE" }, true);
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: "Method not allowed" });
  } catch (error) {
    return res.status(error.status && error.status < 500 ? error.status : 502).json({ error: error.message || "Product operation failed." });
  }
};

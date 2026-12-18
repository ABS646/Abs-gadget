const PROJECT_URL = "https://vxjmipnoqfbvuirdooyt.supabase.co";
const PUBLISHABLE_KEY = "sb_publishable_wzdfzuQZMPzbTbKcZDbasA_u4H-3MHg";
function headers(secret = false) {
  const key = secret ? process.env.SUPABASE_SECRET_KEY : PUBLISHABLE_KEY;
  if (!key) throw new Error("SUPABASE_SECRET_KEY is not configured in Vercel.");
  return { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json" };
}
async function request(path, options = {}, secret = false) {
  const response = await fetch(PROJECT_URL + "/rest/v1/" + path, {
    ...options, headers: { ...headers(secret), ...(options.headers || {}) }
  });
  const body = await response.text();
  let data = null;
  try { data = body ? JSON.parse(body) : null; } catch { data = body; }
  if (!response.ok) {
    const error = new Error(data?.message || data?.hint || "Database request failed (" + response.status + ").");
    error.status = response.status;
    throw error;
  }
  return data;
}
module.exports = { request };

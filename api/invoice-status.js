// GET /api/invoice-status?id=...  → { status: "paid" | "pending" | "failed" }
const BASE = (process.env.BOTXON_GATEWAY_URL || "https://botxon.chat").replace(/\/$/, "");

module.exports = async function handler(req, res) {
  const key = process.env.BOTXON_GATEWAY_KEY;
  if (!key) return res.status(503).json({ error: "not-configured" });

  const id = String((req.query && req.query.id) || "");
  if (!/^[\w-]{1,100}$/.test(id)) return res.status(400).json({ error: "bad-id" });

  try {
    const response = await fetch(`${BASE}/api/gateway/v1/invoices/${encodeURIComponent(id)}`, {
      headers: { Authorization: `Bearer ${key}` },
    });
    if (!response.ok) throw new Error(`botxon-${response.status}`);
    const data = await response.json();
    return res.status(200).json({ status: data.status });
  } catch (err) {
    console.error("[invoice-status]", err);
    return res.status(502).json({ error: "gateway-failed" });
  }
};

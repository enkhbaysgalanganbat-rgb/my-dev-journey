// POST /api/invoice  { cups: 1 | 2 | 4, name }
// Vercel сервер функц: Botxon (QPay) дээр нэхэмжлэх үүсгээд QR буцаана.
// Нууц түлхүүр зөвхөн Vercel → Settings → Environment Variables дотор байна.
const BASE = (process.env.BOTXON_GATEWAY_URL || "https://botxon.chat").replace(/\/$/, "");
const PRICE = 5000;
const ALLOWED_CUPS = [1, 2, 4];

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "method-not-allowed" });
  }

  const key = process.env.BOTXON_GATEWAY_KEY;
  if (!key) return res.status(503).json({ error: "not-configured" });

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }

  const cups = Number(body && body.cups);
  if (!ALLOWED_CUPS.includes(cups)) return res.status(400).json({ error: "bad-cups" });

  const name = String((body && body.name) || "").trim().slice(0, 40);
  const amount = cups * PRICE; // дүнг сервер тооцно, хөтчөөс ирсэн дүнд итгэхгүй
  const orderRef = `coffee-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  try {
    const response = await fetch(`${BASE}/api/gateway/v1/invoices`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        amount,
        description: `Coffee x${cups}`,
        orderRef,
        customerName: name || undefined,
      }),
    });
    if (!response.ok) throw new Error(`botxon-${response.status}`);
    const data = await response.json();

    return res.status(200).json({
      id: data.id,
      amount,
      qrImage: data.qrImage || null,
      qrText: data.qrText || null,
      shortUrl: data.shortUrl || null,
      urls: Array.isArray(data.urls) ? data.urls.slice(0, 20) : [],
    });
  } catch (err) {
    console.error("[invoice]", err);
    return res.status(502).json({ error: "gateway-failed" });
  }
};

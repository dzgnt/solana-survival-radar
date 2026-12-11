// Server-side proxy: the CoinGecko Analyst key lives only in the
// COINGECKO_API_KEY environment variable on the host, never in client code.
const KINDS = { trending: "trending_pools", new: "new_pools" };

export default async function handler(req, res) {
  const kind = KINDS[req.query.kind] ? req.query.kind : "trending";
  const page = Math.min(5, Math.max(1, parseInt(req.query.page || "1", 10) || 1));
  const key = process.env.COINGECKO_API_KEY;
  const url = `https://pro-api.coingecko.com/api/v3/onchain/networks/solana/${KINDS[kind]}?page=${page}`;
  try {
    const r = await fetch(url, {
      headers: key ? { "x-cg-pro-api-key": key } : {},
    });
    const body = await r.text();
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "public, s-maxage=120, stale-while-revalidate=300");
    res.status(r.status).send(body);
  } catch (e) {
    res.status(502).json({ data: [], error: "upstream fetch failed" });
  }
}

export default async function handler(req, res) {
  const rssUrl = req.query.rss || process.env.MASTODON_RSS;
  if (!rssUrl) {
    res.status(400).json({ error: "Falta ?rss=URL" });
    return;
  }
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.status(204).end();
    return;
  }
  try {
    const r = await fetch(rssUrl, { redirect: "follow" });
    if (!r.ok) throw new Error("Error al obtener RSS: " + r.status);
    const text = await r.text();
    const imgRegex = /<img[^>]+src=\"([^\">]+)\"/g;
    const imgs = [];
    let m;
    while ((m = imgRegex.exec(text)) !== null) imgs.push(m[1]);
    const unique = [...new Set(imgs)].slice(0, 200);
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
    res.status(200).json({ images: unique });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

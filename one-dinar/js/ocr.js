// Receipt reading: Tesseract.js runs locally in the browser. The image is never uploaded or stored.
const LABEL = /don\s*[:.]?\s*volon\w*|volontaire\s*s[o0]s|d[o0]n\s+v[o0]l[o0]nt/i;

function lastAmount(line) {
  const clean = line.replace(/\b(DT|TND|D\.T)\b/gi, " ");
  const m = clean.match(/\d+(?:\s?[.,]\s?\d{1,3})?/g);
  if (!m) return null;
  for (let i = m.length - 1; i >= 0; i--) {
    const v = parseFloat(m[i].replace(/\s/g, "").replace(",", "."));
    if (v > 0) return v;
  }
  return null;
}
// Looks for the "Don volontaire SOS" line (same line first, then the next one). Never "largest number".
export function extractDonation(text) {
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  for (let i = 0; i < lines.length; i++) {
    if (!LABEL.test(lines[i])) continue;
    for (const l of [lines[i], lines[i + 1]]) {
      if (!l) continue;
      const a = lastAmount(l.replace(LABEL, " ").replace(/s[o0]\.?s/i, " "));
      if (a !== null) return { amount: a, line: lines[i] };
    }
  }
  return null;
}
export async function readReceipt(file, onProgress) {
  const res = await Tesseract.recognize(file, "fra", {
    logger: m => m.status === "recognizing text" && onProgress && onProgress(Math.round(m.progress * 100))
  });
  return { text: res.data.text, found: extractDonation(res.data.text) };
}

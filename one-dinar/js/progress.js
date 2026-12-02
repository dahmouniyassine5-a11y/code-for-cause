// DEMO values only: NOT official SOS budgets or allocation rules.
export const DEMO = [
  { key: "books", icon: "📚", name: "School Books", share: 0.40, target: 1000 },
  { key: "pens",  icon: "🖊️", name: "Pens and Stationery", share: 0.30, target: 500 },
  { key: "bus",   icon: "🚌", name: "School Buses", share: 0.30, target: 10000 }
];
// total = sum of THIS user's confirmed donations
export function computeProgress(total) {
  return DEMO.map(c => {
    const allocated = total * c.share;
    const pct = Math.min(100, (allocated / c.target) * 100); // visual cap only; allocated keeps real value
    return { ...c, allocated, pct };
  });
}
export function thankMessage(a) {
  if (a <= 1) return "Every contribution matters. Thank you for being part of this journey!";
  if (a <= 5) return "Your generosity helps build a brighter future. Thank you!";
  if (a <= 10) return "Your kindness is part of something bigger. Thank you!";
  return "Your support makes our mission stronger. Thank you!";
}
export const fmt = n => (Math.round(n * 1000) / 1000).toLocaleString("en", { maximumFractionDigits: 3 });

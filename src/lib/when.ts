function relativeDay(d: Date) {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (d.toDateString() === new Date().toDateString()) return "Today";
  if (d.toDateString() === tomorrow.toDateString()) return "Tomorrow";
}

/** "Today", "Tomorrow", or "Sat 12 Dec" (in the device's time zone). */
export function dayLabel(d: Date) {
  return relativeDay(d) ?? d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }).replace(",", "");
}

/** "Today", "Tmrw", or "Sat 12": fits the card's time tile. */
export function shortDayLabel(d: Date) {
  const day = relativeDay(d);
  if (day) return day === "Tomorrow" ? "Tmrw" : day;
  return `${d.toLocaleDateString("en-GB", { weekday: "short" })} ${d.getDate()}`;
}

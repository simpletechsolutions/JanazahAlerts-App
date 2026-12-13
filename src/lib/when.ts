// The app is UK only, so every time is shown and entered in UK time, whatever the device's time zone.
export const UK_TZ = "Europe/London";

/** Formats in UK time with en-GB wording. */
export const ukFormat = (d: Date, opts: Intl.DateTimeFormatOptions) => d.toLocaleString("en-GB", { timeZone: UK_TZ, ...opts });

/** The UK wall-clock parts of a moment. */
export function ukParts(d: Date) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: UK_TZ,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })
      .formatToParts(d)
      .map((x) => [x.type, Number(x.value)]),
  );
  return { year: p.year, month: p.month, day: p.day, hour: p.hour, minute: p.minute };
}

/** Days since 1970 of the UK calendar date: compare two to count days between them. */
export function ukDayNumber(d: Date) {
  const p = ukParts(d);
  return Date.UTC(p.year, p.month - 1, p.day) / 86_400_000;
}

/** `YYYY-MM-DDTHH:mm` in UK time, for a datetime-local input. "" for an invalid Date. */
export function toUkInput(d: Date) {
  if (Number.isNaN(d.getTime())) return "";
  const p = ukParts(d);
  const two = (n: number) => String(n).padStart(2, "0");
  return `${p.year}-${two(p.month)}-${two(p.day)}T${two(p.hour)}:${two(p.minute)}`;
}

/** The moment a UK wall-clock `YYYY-MM-DDTHH:mm` means. Invalid Date if incomplete. */
export function fromUkInput(s: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(s);
  if (!m) return new Date(NaN);
  const wall = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  // UK is UTC+0 or UTC+1: try both and keep the one that reads back as the same wall time.
  for (const offset of [0, 60]) {
    const d = new Date(wall - offset * 60_000);
    if (toUkInput(d) === s) return d;
  }
  return new Date(wall); // a time skipped by the spring clock change: take the UTC reading
}

function relativeDay(d: Date) {
  const days = ukDayNumber(d) - ukDayNumber(new Date());
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
}

/** "Today", "Tomorrow", or "Sat 12 Dec". */
export function dayLabel(d: Date) {
  return relativeDay(d) ?? ukFormat(d, { weekday: "short", day: "numeric", month: "short" }).replace(",", "");
}

/** "Today", "Tmrw", or "Sat 12": fits the card's time tile. */
export function shortDayLabel(d: Date) {
  const day = relativeDay(d);
  if (day) return day === "Tomorrow" ? "Tmrw" : day;
  return `${ukFormat(d, { weekday: "short" })} ${ukParts(d).day}`;
}

// Seeds the LIVE Firebase project with the judge account and invented demo data. Safe to run again:
// it resets the judge password, the demo mosques and the demo janazahs (with fresh upcoming times),
// and leaves anything else alone.
//
//   bws run -- node scripts/seed-production.mts     (needs FIREBASE_TOKEN and firebase-tools installed globally)
//
// Every name, mosque and address here is invented. Postcodes are real so "Near me" and Directions work.
import { execSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { createRequire } from "node:module";
import { fromUkInput, toUkInput } from "../src/lib/when.ts";

const PROJECT = "janazah-alerts-hackathon";
const JUDGE = { email: "judge@janazahalerts.test", password: "JudgeDemo2026" };

// Firebase CLI's own OAuth client turns FIREBASE_TOKEN into an access token, which bypasses the rules as the owner.
const api = createRequire(import.meta.url)(`${execSync("npm root -g").toString().trim()}/firebase-tools/lib/api.js`);
const refresh = process.env.FIREBASE_TOKEN;
if (!refresh) throw new Error("FIREBASE_TOKEN is missing: run through `bws run --`.");
const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
  method: "POST",
  body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refresh, client_id: api.clientId(), client_secret: api.clientSecret() }),
});
if (!tokenRes.ok) throw new Error(`Token exchange failed: ${await tokenRes.text()}`);
const { access_token } = await tokenRes.json();
const headers = { Authorization: `Bearer ${access_token}`, "x-goog-user-project": PROJECT, "Content-Type": "application/json" };

async function call(url: string, body: unknown, method = "POST") {
  const res = await fetch(url, { method, headers, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(`${method} ${url}: ${await res.text()}`);
  return res.json();
}

const ID = `https://identitytoolkit.googleapis.com/v1/projects/${PROJECT}`;
/** Creates the account if missing; sets the password when one is given. Returns the uid. */
async function account(email: string, password?: string): Promise<string> {
  const found = await call(`${ID}/accounts:lookup`, { email: [email] });
  const uid = found.users?.[0]?.localId;
  if (uid) {
    if (password) await call(`${ID}/accounts:update`, { localId: uid, password });
    return uid;
  }
  const made = await call(`${ID}/accounts`, { email, password: password ?? randomBytes(18).toString("base64url"), emailVerified: true });
  return made.localId;
}

const FS = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const value = (v: unknown) =>
  v instanceof Date ? { timestampValue: v.toISOString() } : typeof v === "number" ? { doubleValue: v } : { stringValue: String(v) };
const put = (path: string, data: Record<string, unknown>) =>
  call(`${FS}/${path}`, { fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, value(v)])) }, "PATCH");

async function geocode(postcode: string) {
  const res = await fetch(`https://api.postcodes.io/postcodes/${encodeURIComponent(postcode)}`);
  if (!res.ok) throw new Error(`Postcode ${postcode}: ${res.status}`);
  const { result } = await res.json();
  return { postcode: result.postcode as string, lat: result.latitude as number, lng: result.longitude as number };
}

// Demo mosques. Pending ones give judges something to approve; re-running puts them back to pending.
const MOSQUES = [
  { key: "noor", name: "Masjid an-Noor (demo)", address: "14 Cable Row, London", postcode: "E1 1LR", phone: "020 7946 0101", status: "approved" },
  { key: "rahma", name: "Rahma Community Centre (demo)", address: "3 Mill Lane, Bow, London", postcode: "E3 2JN", phone: "020 7946 0102", status: "approved" },
  { key: "salam", name: "Dar as-Salam Mosque (demo)", address: "77 Larch Road, Birmingham", postcode: "B11 1PJ", phone: "0121 496 0103", status: "approved" },
  { key: "iman", name: "Iman Trust Mosque (demo)", address: "22 Weaver Street, Manchester", postcode: "M13 9JB", phone: "0161 496 0104", status: "approved" },
  { key: "huda", name: "Al-Huda Masjid (demo)", address: "9 Fenwick Grove, Bradford", postcode: "BD8 9NF", phone: "01632 960105", status: "pending" },
  { key: "furqan", name: "Furqan Education Trust (demo)", address: "41 Orchard Way, Leicester", postcode: "LE5 1QL", phone: "0116 496 0106", status: "pending" },
] as const;

// [mosque, deceased, days from today, UK time, notes]. Most sit near E1 so a judge can try "Near me" with E1.
const JANAZAHS: [string, string, number, string, string][] = [
  ["noor", "Abdul Karim Rahman", 0, "13:00", "After Zuhr. Burial to follow."],
  ["rahma", "Halima Begum", 0, "14:15", "After Asr."],
  ["salam", "Mohammed Yusuf Patel", 0, "12:45", "After Zuhr."],
  ["noor", "Ibrahim Ali Hassan", 1, "12:30", "After Zuhr. Sisters' area available."],
  ["rahma", "Fatima Zahra Choudhury", 1, "14:15", "After Asr."],
  ["iman", "Bilal Ahmed Khan", 1, "13:00", ""],
  ["noor", "Ayesha Siddiqui", 2, "12:30", "After Zuhr."],
  ["salam", "Rukhsana Akhtar", 2, "14:00", "After Asr. Burial to follow."],
  ["rahma", "Yusuf Abdullah Osman", 3, "16:00", "After Maghrib."],
  ["iman", "Zainab Mahmood", 4, "12:30", "After Zuhr."],
  ["noor", "Hamza Iqbal", 5, "13:00", ""],
  ["salam", "Khadija Rashid", 6, "14:15", "After Asr."],
  ["rahma", "Mustafa Hussain", 7, "12:30", "After Zuhr."],
  ["iman", "Maryam Begum Uddin", 9, "13:00", ""],
  ["noor", "Tariq Mahmood Shah", 11, "14:15", "After Asr."],
  ["salam", "Saeed Anwar Qureshi", 13, "12:30", "After Zuhr."],
  ["rahma", "Amina Noor Farah", 16, "13:00", ""],
  ["noor", "Idris Mohamed Jama", 19, "14:15", "After Asr."],
  ["iman", "Safiya Hussein", 22, "12:30", "After Zuhr."],
  ["noor", "Nasir Uddin Ahmed", 26, "13:00", "After Zuhr."],
];

/** The UK wall time `hhmm` on today + `days`, pushed a day on if it has already passed. */
function ukTime(days: number, hhmm: string) {
  const day = new Date(Date.now() + days * 86_400_000);
  let d = fromUkInput(`${toUkInput(day).slice(0, 10)}T${hhmm}`);
  if (d.getTime() < Date.now() + 30 * 60_000) d = fromUkInput(`${toUkInput(new Date(d.getTime() + 86_400_000)).slice(0, 10)}T${hhmm}`);
  return d;
}

const judgeUid = await account(JUDGE.email, JUDGE.password);
await put(`admins/${judgeUid}`, { email: JUDGE.email });
console.log(`judge admin: ${JUDGE.email}`);

const mosques: Record<string, { uid: string; name: string; address: string; place: Awaited<ReturnType<typeof geocode>> }> = {};
for (const m of MOSQUES) {
  const email = `${m.key}.mosque@janazahalerts.test`;
  const uid = await account(email);
  const place = await geocode(m.postcode);
  await put(`mosques/${uid}`, { name: m.name, address: m.address, postcode: place.postcode, phone: m.phone, email, status: m.status, createdAt: new Date() });
  mosques[m.key] = { uid, name: m.name, address: m.address, place };
  console.log(`mosque ${m.status}: ${m.name}`);
}

for (const [i, [key, name, days, time, notes]] of JANAZAHS.entries()) {
  const m = mosques[key];
  const startsAt = ukTime(days, time);
  await put(`janazahs/demo-${String(i + 1).padStart(2, "0")}`, {
    name, mosqueName: m.name, address: m.address, notes, ...m.place, startsAt, postedBy: m.uid, createdAt: new Date(),
  });
  console.log(`janazah ${toUkInput(startsAt)} ${m.place.postcode} ${name}`);
}
console.log("done");

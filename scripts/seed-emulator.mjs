// Seeds the LOCAL Firebase emulators (never the real project) with test accounts and janazahs.
// Run with the emulators up: npm run seed. Safe to run again (accounts are reused, janazahs overwritten).
// Test accounts (emulator only, password "password123"):
//   admin@test.local     admin
//   approved@test.local  approved mosque
//   pending@test.local   mosque waiting for approval
const PROJECT = "janazah-alerts-hackathon";
const AUTH = "http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1";
const FS = `http://127.0.0.1:8080/v1/projects/${PROJECT}/databases/(default)/documents`;
const PASSWORD = "password123";

async function user(email) {
  const body = JSON.stringify({ email, password: PASSWORD, returnSecureToken: true });
  const opts = { method: "POST", headers: { "Content-Type": "application/json" }, body };
  let res = await fetch(`${AUTH}/accounts:signUp?key=fake`, opts);
  if (!res.ok) res = await fetch(`${AUTH}/accounts:signInWithPassword?key=fake`, opts);
  if (!res.ok) throw new Error(`${email}: ${await res.text()}`);
  return (await res.json()).localId;
}

const value = (v) =>
  v instanceof Date ? { timestampValue: v.toISOString() }
  : typeof v === "number" ? { doubleValue: v }
  : { stringValue: v };

// "Bearer owner" bypasses security rules on the emulator only.
async function put(path, data) {
  const fields = Object.fromEntries(Object.entries(data).map(([k, v]) => [k, value(v)]));
  const res = await fetch(`${FS}/${path}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: "Bearer owner" },
    body: JSON.stringify({ fields }),
  });
  if (!res.ok) throw new Error(`${path}: ${await res.text()}`);
}

const hours = (h) => new Date(Date.now() + h * 3600 * 1000);

const admin = await user("admin@test.local");
const approved = await user("approved@test.local");
const pending = await user("pending@test.local");

await put(`admins/${admin}`, {});
await put(`mosques/${approved}`, {
  name: "East London Mosque", address: "82-92 Whitechapel Rd, London", postcode: "E1 1JQ",
  phone: "020 7650 3000", email: "approved@test.local", status: "approved", createdAt: hours(-48),
});
await put(`mosques/${pending}`, {
  name: "Green Lane Masjid", address: "20 Green Ln, Small Heath, Birmingham", postcode: "B9 5DB",
  phone: "0121 773 0019", email: "pending@test.local", status: "pending", createdAt: hours(-2),
});

const janazahs = [
  { name: "Abdul Rahman Khan", mosqueName: "East London Mosque", address: "82-92 Whitechapel Rd, London", postcode: "E1 1JQ", lat: 51.5175, lng: -0.0652, startsAt: hours(3), notes: "After Zuhr" },
  { name: "Fatima Begum", mosqueName: "East London Mosque", address: "82-92 Whitechapel Rd, London", postcode: "E1 1JQ", lat: 51.5175, lng: -0.0652, startsAt: hours(26), notes: "" },
  { name: "Yusuf Ali", mosqueName: "Green Lane Masjid", address: "20 Green Ln, Small Heath, Birmingham", postcode: "B9 5DB", lat: 52.4739, lng: -1.8601, startsAt: hours(20), notes: "After Asr. Burial at Handsworth Cemetery." },
  { name: "Maryam Hussain", mosqueName: "Makkah Masjid", address: "Brudenell Grove, Leeds", postcode: "LS6 1HR", lat: 53.8113, lng: -1.5684, startsAt: hours(45), notes: "" },
];
for (const [i, j] of janazahs.entries()) await put(`janazahs/seed-${i}`, { ...j, postedBy: approved, createdAt: new Date() });

console.log(`Seeded: 3 accounts (password ${PASSWORD}) and ${janazahs.length} janazahs.`);

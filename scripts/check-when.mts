// Run: node scripts/check-when.mts  (passes in any machine time zone)
import assert from "node:assert";
import { fromUkInput, toUkInput, ukParts } from "../src/lib/when.ts";

for (const s of ["2026-12-13T13:30", "2026-07-01T09:05", "2026-10-25T00:30", "2026-03-29T03:15"]) assert.equal(toUkInput(fromUkInput(s)), s);
assert.equal(fromUkInput("2026-07-01T12:00").toISOString(), "2026-07-01T11:00:00.000Z"); // BST
assert.equal(fromUkInput("2026-12-13T12:00").toISOString(), "2026-12-13T12:00:00.000Z"); // GMT
assert.equal(ukParts(new Date("2026-12-13T23:30:00Z")).day, 13);
assert.ok(Number.isNaN(fromUkInput("2026-12-13").getTime()));
console.log("when: ok");

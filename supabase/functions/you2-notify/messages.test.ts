import assert from "node:assert/strict";
import * as Y from "../_shared/you2-core.js";
import { checkinMessage, morningMessage, pivotMessage } from "./messages.ts";

const WED = "2026-12-02";

Deno.test("morning names the day's workout", () => {
  assert.match(morningMessage(Y.normalize({}), "2026-11-30").title, /Strength/);
});

Deno.test("the Pivot names a practice, and says nothing on a logged couch night", () => {
  const doc = Y.normalize({});
  assert.match(pivotMessage(doc, "2026-12-01")!.title, /The Pivot · /);
  doc.days[WED] = { pivot: "couch" };
  assert.equal(pivotMessage(doc, WED), null);
});

Deno.test("a slipping week brings back your own words", () => {
  const msg = pivotMessage(Y.normalize({ startDate: "2026-11-01", vision: { why: "I want to feel strong again." } }), "2026-12-05")!; // Saturday, nothing done all week
  assert.equal(msg.title, "Your future self");
  assert.match(msg.body, /“I want to feel strong again.”/);
  // With no vision written yet, it still makes sense.
  assert.match(pivotMessage(Y.normalize({ startDate: "2026-11-01" }), "2026-12-05")!.body, /^The week is slipping/);
});

Deno.test("no check-in reminder once it's done", () => {
  const doc = Y.normalize({ days: { [WED]: { checkin: { mood: 3 } } } });
  assert.equal(checkinMessage(doc, WED), null);
  assert.ok(checkinMessage(Y.normalize({}), WED));
});

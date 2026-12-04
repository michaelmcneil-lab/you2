import assert from "node:assert/strict";
import * as Y from "../_shared/you2-core.js";
import { checkinMessage, medsMessage, morningMessage, pivotMessage } from "./messages.ts";

const WED = "2026-12-02";

Deno.test("morning names the day's workout", () => {
  assert.match(morningMessage(Y.normalize({}), "2026-11-30").title, /Strength/);
});

Deno.test("the Pivot names an activity and why, and says nothing on a logged couch night", () => {
  const doc = Y.normalize({});
  const msg = pivotMessage(doc, "2026-12-01")!;
  assert.match(msg.title, /The Pivot · /);
  assert.match(msg.body, /need(s)? feeding this week/);
  assert.match(pivotMessage(Y.normalize({}), "2026-12-03")!.body, /^Strength day, 0 of/);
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

Deno.test("the meds reminder counts what's left and never names a med", () => {
  const doc = Y.normalize({ settings: { meds: ["Alpha", "Beta", "Gamma"] }, days: { [WED]: { meds: { Alpha: true } } } });
  const msg = medsMessage(doc, WED)!;
  assert.equal(msg.body, "2 of 3 not logged yet today.");
  assert.doesNotMatch(msg.title + msg.body, /Alpha|Beta|Gamma/);
  doc.days[WED].meds = { Alpha: true, Beta: true, Gamma: true };
  assert.equal(medsMessage(doc, WED), null);
  assert.equal(medsMessage(Y.normalize({}), WED), null); // no meds listed
});

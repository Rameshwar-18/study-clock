import test from "node:test";
import assert from "node:assert/strict";
import { advance, elapsed, formatLap, formatTime, idle, initialSession, settle, toggle } from "../app/timing.ts";

const minute = 60_000;
const lengths = { Focus: 25 * minute, "Short Break": 5 * minute, "Long Break": 15 * minute, Countdown: 5000 };
const start = { ...initialSession, Pomodoro: toggle(idle, 0) };

test("a persisted, paused interval keeps its elapsed time until resumed", () => {
  const span = toggle(start.Pomodoro, 1234);
  const restored = JSON.parse(JSON.stringify(span));
  assert.equal(elapsed(restored, minute), 1234);
  assert.equal(elapsed(toggle(restored, minute), minute + 100), 1334);
});

test("manual advancement gives a long break after the fourth focus interval", () => {
  let state = start;
  for (let round = 1; round <= 4; round++) {
    assert.equal(state.phase, "Focus");
    assert.equal(state.round, round);
    state = { ...state, ...advance(state) };
    assert.equal(state.phase, round === 4 ? "Long Break" : "Short Break");
    state = { ...state, ...advance(state) };
  }
  assert.deepEqual(state, initialSession);
});

test("a suspended tab recovers both timers and reports each completion once", () => {
  const state = { ...start, Countdown: toggle(idle, 0) };
  const { next, completed } = settle(state, lengths, false, 29 * minute);
  assert.deepEqual(completed, ["Countdown", "Focus"]);
  assert.deepEqual(next.Pomodoro, { elapsed: lengths.Focus, started: null });
  assert.deepEqual(next.Countdown, { elapsed: lengths.Countdown, started: null });
  assert.deepEqual(settle(next, lengths, false, 45 * minute).completed, []);
  assert.deepEqual(toggle(next.Countdown, 45 * minute, lengths.Countdown), { elapsed: 0, started: 45 * minute });
});

test("auto-start carries late ticks across breaks without drifting", () => {
  const { next } = settle(start, lengths, true, 25 * minute);
  assert.equal(next.phase, "Short Break");
  assert.equal(next.Pomodoro.started, 25 * minute);
  const later = settle(next, lengths, true, 117 * minute).next;
  assert.equal(later.phase, "Long Break");
  assert.equal(later.round, 4);
  assert.equal(later.Pomodoro.started, 115 * minute);
  const resumed = settle(later, lengths, true, 130 * minute * 15 + 400).next;
  assert.equal(resumed.round, 1);
  assert.equal(elapsed(resumed.Pomodoro, 130 * minute * 15 + 400), 400);
});

test("changing mode does not pause a running focus session", () => {
  const other = { ...start, mode: "Flip Clock" };
  const { next } = settle(other, lengths, false, lengths.Focus - 1);
  assert.equal(next, other);
  assert.deepEqual(settle(other, lengths, false, lengths.Focus).completed, ["Focus"]);
});

test("stopwatch splits truncate to hundredths and include hours when needed", () => {
  assert.equal(formatLap(9819), "00:09.81");
  assert.equal(formatLap(3661123), "01:01:01.12");
  assert.equal(formatTime(5999), "99:59");
  assert.equal(formatTime(59, true), "00:00:59");
});

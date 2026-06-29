import assert from "node:assert/strict";
import test from "node:test";
import { encodeLinePayloadV4, newDictionaryState } from "./dictionary.js";
import { label } from "./labels.js";
import type { Payload } from "./payload.js";

test("encodeLinePayloadV4 sends only new series definitions", () => {
  const state = newDictionaryState();
  state.sessionID = "test-session";

  const first: Payload = {
    counters: [{ metric: "requests", value: 1, labels: [label("env", "prod")], timestamp: 1730000000 }],
    values: [],
    uniques: [],
  };
  const firstBody = encodeLinePayloadV4(first, state).toString("utf8");
  assert.match(firstBody, /^H\|4\|s\|test-session\|1\n/);
  assert.equal((firstBody.match(/\nS\|/g) ?? []).length, 1);

  const second: Payload = {
    counters: [
      { metric: "requests", value: 2, labels: [label("env", "prod")], timestamp: 1730000001 },
      { metric: "latency_ms", value: 123, labels: [label("env", "prod")], timestamp: 1730000001 },
    ],
    values: [],
    uniques: [],
  };
  const secondBody = encodeLinePayloadV4(second, state).toString("utf8");
  assert.equal((secondBody.match(/\nS\|/g) ?? []).length, 1);
  assert.match(secondBody, /\nS\|1\|latency_ms\|/);
  assert.doesNotMatch(secondBody, /\nS\|0\|requests\|/);
});

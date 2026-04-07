import { test } from "node:test";
import assert from "node:assert/strict";
import { similarity, type SimilarityResult } from "./index";

test("Testing similarity function", () => {
  assert.equal(similarity("Dublin", "Dublin"), 1);
  assert.equal(similarity("Dublin", "Doblin"), 0.833);
  assert.equal(similarity("Dublin", "dublin"), 0.833);
});

test("Testing similarity ignoring case", () => {
  assert.equal(similarity("Dublin", "dublin", { ignorecase: true }), 1);
  assert.equal(similarity("eire", "Eire", { ignorecase: true }), 1);
});

test("Testing similarity stemming case", () => {
  assert.equal(similarity("Trying", "Try", { stem: true }), 1);
});

test("Testing similarity except words", () => {
  assert.equal(
    similarity("should be equal", "should equal", { except: ["be"] }),
    1,
  );
});

test("Testing all options together", () => {
  assert.equal(
    similarity("Trying to Be equal", "try equal", {
      except: ["to", "be"],
      ignorecase: true,
      stem: true,
    }),
    1,
  );
});

test("Testing string, array comparison", () => {
  const results = similarity("Dublin", [
    "Dublin",
    "Doblin",
  ]) as SimilarityResult[];
  assert.equal(results[0]!.value, 1);
  assert.equal(results[1]!.value, 0.833);
});

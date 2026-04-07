import { test } from "node:test";
import assert from "node:assert/strict";
import {
  stemmer,
  getStemmed,
  getExcept,
  getStr,
  getMaxLen,
  getDistance,
  checkArgs
} from './utils.ts'

test("Testing stemmer function", () => {
  assert.equal(getStemmed("trying"), "try");
});

test("Testing stemmer directly", () => {
  assert.equal(stemmer("trying"), "try");
  assert.equal(stemmer("running"), "run");
  assert.equal(stemmer("happily"), "happili");
});

test("Testing except words function", () => {
  const result = getExcept("this is a test with except words", ["a", "test"]);
  assert.equal(result, "this is with except words");
});

test("Testing getDistance", () => {
  assert.equal(getDistance("a", "a", 1), 1);
  assert.equal(getDistance("aaaa", "aaab", 4), 0.75);
});

test("Testing getMaxLen", () => {
  const maxlen = getMaxLen(["a", "test"]);
  assert.equal(maxlen[0]!.len, 4);
});

test("Testing getStr functions", () => {
  const testStr = "This Is trying a Test";
  assert.equal(getStr(testStr), "This Is trying a Test");
  assert.equal(getStr(testStr, { ignorecase: true }), "this is trying a test");
  assert.equal(
    getStr(testStr, { ignorecase: true, stem: true }),
    "thi is try a test",
  );
});

test("Testing checkArgs", () => {
  assert.equal(checkArgs("string1", "string2"), "string");
  assert.equal(checkArgs("string1", ["arrelem1", "arrelem2"]), "array");
  assert.equal(checkArgs("string1", { arrelem1: 1 }), undefined);
});

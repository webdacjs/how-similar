import {
  getMaxLen,
  getDistance,
  checkArgs,
  type SimilarityOptions,
} from "./utils";

export type { SimilarityOptions };

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/**
 * Represents the similarity result when comparing a string
 * against multiple candidate strings.
 */
export interface SimilarityResult {
  /** The compared string */
  key: string;

  /** Similarity score (higher = more similar) */
  value: number;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Computes similarity between two strings.
 *
 * @param str1 - First string to compare
 * @param str2 - Second string to compare
 * @param opts - Optional configuration for similarity calculation
 *
 * @returns A numeric similarity score (higher = more similar),
 *          or an error message string if arguments are invalid.
 *
 * @example
 * ```ts
 * stringSimilarity("hello", "hallo"); // e.g. 0.8
 * ```
 */
export function stringSimilarity(
  str1: string,
  str2: string,
  opts?: SimilarityOptions,
): number | string {
  if (checkArgs(str1, str2) === "string") {
    return getDistance(str1, str2, getMaxLen([str1, str2], opts)[0]!.len, opts);
  }
  return "Both arguments need to be String for stringSimilarity";
}

/**
 * Computes similarity between a string and an array of strings.
 *
 * Each element in the array is compared to the input string,
 * and results are sorted in descending order of similarity.
 *
 * @param str1 - The reference string
 * @param arr1 - Array of strings to compare against
 * @param opts - Optional configuration for similarity calculation
 *
 * @returns An array of similarity results sorted by best match first,
 *          or an error message string if arguments are invalid.
 *
 * @example
 * ```ts
 * stringArraySimilarity("hello", ["hallo", "world"]);
 * // [
 * //   { key: "hallo", value: 0.8 },
 * //   { key: "world", value: 0.2 }
 * // ]
 * ```
 */
export function stringArraySimilarity(
  str1: string,
  arr1: string[],
  opts?: SimilarityOptions,
): SimilarityResult[] | string {
  if (checkArgs(str1, arr1) === "array") {
    const maxlen = getMaxLen([str1, ...arr1], opts)[0]!.len;
    return arr1
      .map((x) => ({ key: x, value: getDistance(str1, x, maxlen, opts) }))
      .sort((a, b) => b.value - a.value);
  }
  return "First argument need to be a string and second an array for stringArraySimilarity";
}

/**
 * Generic similarity function with overloads.
 *
 * - If `arg2` is a string → returns similarity score
 * - If `arg2` is an array → returns ranked similarity results
 *
 * @param arg1 - Reference string
 * @param arg2 - String or array of strings to compare
 * @param opts - Optional configuration for similarity calculation
 *
 * @returns
 * - `number` → similarity score (string vs string)
 * - `SimilarityResult[]` → ranked matches (string vs array)
 * - `string` → error message (invalid input)
 *
 * @example
 * ```ts
 * similarity("hello", "hallo"); // number
 *
 * similarity("hello", ["hallo", "world"]);
 * // SimilarityResult[]
 * ```
 */
export function similarity(
  arg1: string,
  arg2: string,
  opts?: SimilarityOptions,
): number | string;
export function similarity(
  arg1: string,
  arg2: string[],
  opts?: SimilarityOptions,
): SimilarityResult[];
export function similarity(
  arg1: string,
  arg2: string | string[],
  opts?: SimilarityOptions,
): number | string | SimilarityResult[] {
  if (checkArgs(arg1, arg2) === "string") {
    return stringSimilarity(arg1, arg2 as string, opts);
  }
  return stringArraySimilarity(arg1, arg2 as string[], opts);
}

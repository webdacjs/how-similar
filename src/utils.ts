// ---------------------------------------------------------------------------
// Options type shared across the public API
// ---------------------------------------------------------------------------
export interface SimilarityOptions {
  /** Normalise both strings to lower-case before comparing. */
  ignorecase?: boolean;
  /** Apply Porter stemming to each word before comparing. */
  stem?: boolean;
  /** Words to strip from both strings before comparing. */
  except?: string[];
}

// ---------------------------------------------------------------------------
// Levenshtein distance (replaces `leven`)
// Two-row DP: O(m·n) time, O(min(m,n)) space.
// ---------------------------------------------------------------------------
export function leven(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  // Keep the shorter string in b to minimise row allocation.
  if (a.length < b.length) {
    const t = a;
    a = b;
    b = t;
  }

  const bLen = b.length;
  let prev: number[] = Array.from({ length: bLen + 1 }, (_, i) => i);
  let curr: number[] = new Array(bLen + 1);

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= bLen; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        prev[j]! + 1, // deletion
        curr[j - 1]! + 1, // insertion
        prev[j - 1]! + cost, // substitution
      );
    }
    [prev, curr] = [curr, prev];
  }

  return prev[bLen]!;
}

// ---------------------------------------------------------------------------
// Porter Stemmer (replaces `stemmer`)
// Regex-based faithful port. 'y' counts as a vowel in stem position.
// ---------------------------------------------------------------------------
export function stemmer(value: string): string {
  value = String(value).toLowerCase();
  if (value.length < 3) return value;

  let firstCharY = false;
  if (value.charCodeAt(0) === 121 /* 'y' */) {
    firstCharY = true;
    value = "Y" + value.slice(1);
  }

  const C = "[^aeiou]";
  const V = "[aeiouy]";
  const Cs = `(${C}[^aeiouy]*)`;
  const Vs = `(${V}[aeiou]*)`;

  const gt0 = new RegExp(`^${Cs}?${Vs}${Cs}`);
  const eq1 = new RegExp(`^${Cs}?${Vs}${Cs}${Vs}?$`);
  const gt1 = new RegExp(`^${Cs}?(${Vs}${Cs}){2,}`);
  const vowelInStem = new RegExp(`^${Cs}?${V}`);
  const cvc = new RegExp(`^${Cs}${V}[^aeiouwxy]$`);

  let match: RegExpExecArray | null;

  // Step 1a
  if (/^.+?(ss|i)es$/.test(value)) value = value.slice(0, -2);
  else if (/^.+?[^s]s$/.test(value)) value = value.slice(0, -1);

  // Step 1b
  if ((match = /^(.+?)eed$/.exec(value))) {
    if (gt0.test(match[1]!)) value = value.slice(0, -1);
  } else if (
    (match = /^(.+?)(ed|ing)$/.exec(value)) &&
    vowelInStem.test(match[1]!)
  ) {
    value = match[1]!;
    if (/(at|bl|iz)$/.test(value)) value += "e";
    else if (/([^aeiouylsz])\1$/.test(value)) value = value.slice(0, -1);
    else if (cvc.test(value)) value += "e";
  }

  // Step 1c
  if ((match = /^(.+?)y$/.exec(value)) && vowelInStem.test(match[1]!))
    value = match[1]! + "i";

  // Step 2
  const step2map: Record<string, string> = {
    ational: "ate",
    tional: "tion",
    enci: "ence",
    anci: "ance",
    izer: "ize",
    bli: "ble",
    alli: "al",
    entli: "ent",
    eli: "e",
    ousli: "ous",
    ization: "ize",
    ation: "ate",
    ator: "ate",
    alism: "al",
    iveness: "ive",
    fulness: "ful",
    ousness: "ous",
    aliti: "al",
    iviti: "ive",
    biliti: "ble",
    logi: "log",
  };
  const step2re = new RegExp(`^(.+?)(${Object.keys(step2map).join("|")})$`);
  if ((match = step2re.exec(value)) && gt0.test(match[1]!))
    value = match[1]! + step2map[match[2]!]!;

  // Step 3
  const step3map: Record<string, string> = {
    icate: "ic",
    ative: "",
    alize: "al",
    iciti: "ic",
    ical: "ic",
    ful: "",
    ness: "",
  };
  const step3re = new RegExp(`^(.+?)(${Object.keys(step3map).join("|")})$`);
  if ((match = step3re.exec(value)) && gt0.test(match[1]!))
    value = match[1]! + step3map[match[2]!]!;

  // Step 4
  const step4re =
    /^(.+?)(al|ance|ence|er|ic|able|ible|ant|ement|ment|ent|ou|ism|ate|iti|ous|ive|ize)$/;
  if ((match = step4re.exec(value)) && gt1.test(match[1]!)) value = match[1]!;
  else if ((match = /^(.+?(s|t))(ion)$/.exec(value)) && gt1.test(match[1]!))
    value = match[1]!;

  // Step 5a
  if (
    (match = /^(.+?)e$/.exec(value)) &&
    (gt1.test(match[1]!) || (eq1.test(match[1]!) && !cvc.test(match[1]!)))
  )
    value = match[1]!;

  // Step 5b
  if (/ll$/.test(value) && gt1.test(value)) value = value.slice(0, -1);

  return firstCharY ? "y" + value.slice(1) : value;
}

// ---------------------------------------------------------------------------
// Internals
// ---------------------------------------------------------------------------
interface LenEntry {
  k: string;
  len: number;
}

function sortByDesc(arr: LenEntry[]): LenEntry[] {
  return [...arr].sort((a, b) => b.len - a.len);
}

export function getStemmed(str: string): string {
  return str
    .split(" ")
    .map((x) => stemmer(x))
    .join(" ");
}

export function getExcept(str: string, except: string[]): string {
  return str
    .split(" ")
    .filter((x) => !except.includes(x))
    .join(" ");
}

export function getStr(str: string, opts: SimilarityOptions = {}): string {
  if (opts.ignorecase) str = str.toLowerCase();
  if (opts.stem) str = getStemmed(str);
  if (opts.except) str = getExcept(str, opts.except);
  return str;
}

const round = (num: number): number =>
  Math.round(num * Math.pow(10, 3)) / Math.pow(10, 3);

export function getMaxLen(arr: string[], opts?: SimilarityOptions): LenEntry[] {
  return sortByDesc(arr.map((x) => ({ k: x, len: getStr(x, opts).length })));
}

export function getDistance(
  str1: string,
  str2: string,
  maxlen: number,
  opts?: SimilarityOptions,
): number {
  return round(
    (maxlen - leven(getStr(str1, opts), getStr(str2, opts))) / maxlen,
  );
}

export function checkStrings(arg1: unknown, arg2: unknown): boolean {
  return typeof arg1 === "string" && typeof arg2 === "string";
}

export function checkStringArray(arg1: unknown, arg2: unknown): boolean {
  return typeof arg1 === "string" && Array.isArray(arg2);
}

export function checkArgs(
  arg1: unknown,
  arg2: unknown,
): "string" | "array" | undefined {
  if (checkStrings(arg1, arg2)) return "string";
  if (checkStringArray(arg1, arg2)) return "array";
  return undefined;
}

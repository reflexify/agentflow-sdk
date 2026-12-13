import { refuse } from "./core.js";
// A dependency range is read by the server with Rust's semver::VersionReq::parse, so it is checked here with the same grammar:
// comparators joined by commas, each `[op]major[.minor[.patch[-pre][+build]]]`, with `*`, `x` or `X` for a part.
const NUM = "(?:0|[1-9][0-9]*)";
const WILD = "[*xX]";
const PART = `(?:${NUM}|${WILD})`;
const PRE_ID = "(?:0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*)";
const BUILD_ID = "[0-9A-Za-z-]+";
const FULL = `${NUM}\\.${NUM}\\.${NUM}(?:-${PRE_ID}(?:\\.${PRE_ID})*)?(?:\\+${BUILD_ID}(?:\\.${BUILD_ID})*)?`;
// A wildcard part may only be followed by wildcard parts, so `1.*.3` is not a version.
const VERSION = `(?:${FULL}|${NUM}|${NUM}\\.${PART}|${NUM}\\.${NUM}\\.${PART}|${NUM}\\.${WILD}\\.${WILD})`;
const COMPARATOR = new RegExp(`^(?:(?:>=|<=|=|>|<|~|\\^) *)?${VERSION}$`);
// Rust accepts a wildcard major only as the whole requirement: `*`, `x` or `X` alone, with no operator and no other comparator.
const ONLY_WILD = new RegExp(`^ *${WILD} *$`);
// Rust trims ASCII spaces only, not tabs or newlines.
const trimSpaces = (text) => text.replace(/^ +| +$/g, "");
const valid = (part) => COMPARATOR.test(trimSpaces(part));
export function checkRange(range, pointer) {
    const where = "package-manifest.json";
    if (typeof range !== "string")
        refuse(where, pointer, "a dependency range is a string such as \">=0.2.5, <1.0.0\"");
    if (ONLY_WILD.test(range) || range.split(",").every((part) => valid(part)))
        return;
    const spaced = trimSpaces(range).split(/ +/);
    // The hint is for whole comparators only: it skips inputs like `>= 1`, which split on the space into an operator and a version.
    if (!range.includes(",") && spaced.length > 1 && spaced.every((s) => valid(s)) && !/^(?:>=|<=|=|>|<|~|\^)$/.test(spaced[0])) {
        refuse(where, pointer, `${JSON.stringify(range)} joins comparators with a space: separate them with a comma, as ${JSON.stringify(spaced.join(", "))}`);
    }
    refuse(where, pointer, `${JSON.stringify(range)} is not a Rust semver range: write comparators like "^0.2.5", "=0.3.0" or ">=0.2.5, <1.0.0", separated by commas`);
}
//# sourceMappingURL=dependency-range.js.map
// Shared by the panel; `node scale-math.js` runs the self-check.

// Calculator: + - * / ( ) and %, e.g. "2400 / 4 * 1.5", "25%". Anything else -> null.
function calc(s) {
    s = String(s).trim();
    if (!s || !/^[\d+\-*/().%\s]+$/.test(s)) return null;
    s = s.replace(/(\d*\.?\d+)%/g, "($1/100)");
    try {
        var v = Function('"use strict"; return (' + s + ");")();
        return typeof v === "number" && isFinite(v) ? v : null;
    } catch (e) {
        return null;
    }
}

// Length units in mm. Illustrator treats px as pt.
var MM = {
    mm: 1, cm: 10, m: 1000, in: 25.4, inch: 25.4, inches: 25.4, '"': 25.4,
    ft: 304.8, foot: 304.8, feet: 304.8, "'": 304.8, yd: 914.4,
    pt: 25.4 / 72, px: 25.4 / 72, pc: 25.4 / 6
};
var UNIT_RE = /(\d*\.?\d+)\s*(mm|cm|inches|inch|in|ft|feet|foot|yd|pt|px|pc|m|"|')/g;

function hasUnit(s) { return new RegExp(UNIT_RE.source).test(String(s)); }

// Calculator that understands lengths, answered in `unit` (the document's):
// calcLength("3.2 ft", "mm") -> 975.36, "3'2\"" -> 3 ft + 2 in, bare numbers are already in `unit`.
function calcLength(s, unit) {
    var to = MM[unit] || MM.pt;
    s = String(s).replace(UNIT_RE, function (_, n, u) { return "[" + n + "*" + MM[u] / to + "]"; });
    s = s.replace(/\]\s*\[/g, "]+[").replace(/\[/g, "(").replace(/\]/g, ")"); // 3'2" = 3' + 2"
    return calc(s);
}

// "1/4", "1:4", "0.25", "25%", even "1/(2*2)" -> 0.25. Unreadable or <= 0 -> null.
function parseScale(s) {
    var v = calc(String(s).replace(/:/g, "/"));
    return v > 0 ? v : null;
}

function formatScale(r) {
    var n = 1 / r;
    if (Math.abs(n - Math.round(n)) < 1e-6) return "1/" + Math.round(n);
    if (Math.abs(r - Math.round(r)) < 1e-6) return Math.round(r) + "/1";
    return String(Math.round(r * 10000) / 10000);
}

function round2(x) { return String(Math.round(x * 100) / 100); }

if (typeof window === "undefined") {
    var eq = function (a, b) { if (a !== b && Math.abs(a - b) > 1e-9) throw new Error(a + " != " + b); };
    eq(calc("2400 / 4 * 1.5"), 900);
    eq(calc("(2 + 3) * 4"), 20);
    eq(calc("50% * 30"), 15);
    eq(calc("alert(1)"), null);
    eq(calc("2 +"), null);
    eq(calc("1/0"), null);
    eq(parseScale("1/4"), 0.25);
    eq(parseScale("1 : 10"), 0.1);
    eq(parseScale("25%"), 0.25);
    eq(parseScale("0.5"), 0.5);
    eq(parseScale("-1/4"), null);
    eq(parseScale("abc"), null);
    eq(calcLength("3.2 ft", "mm"), 975.36);
    eq(calcLength("3'2\"", "in"), 38);
    eq(calcLength("1m + 20cm", "mm"), 1200);
    eq(calcLength("72pt", "in"), 1);
    eq(calcLength("100", "mm"), 100);
    eq(calcLength("2 * 1.5 ft", "in"), 36);
    eq(calcLength("3 apples", "mm"), null);
    eq(hasUnit("3.2ft"), true);
    eq(hasUnit("2400/4"), false);
    eq(formatScale(1 / 6), "1/6");
    eq(formatScale(2), "2/1");
    eq(formatScale(0.3), "0.3");
    console.log("ok");
}

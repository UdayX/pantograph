// host.jsx: runs inside Illustrator. The panel (index.html) calls scaleInfo() and scaleApply().
// Each object remembers its current scale in a hidden tag, so going 1/4 -> 1/10
// resizes by 0.4 (back to 1, then to 1/10), not by 0.1 again.
// Written for ExtendScript (ES3): no JSON, and no nested ternaries (its parser mis-reads some).

var TAG = "scaleRatio";

function findTag(item) {
    for (var i = 0; i < item.tags.length; i++) if (item.tags[i].name === TAG) return item.tags[i];
    return null;
}

function getScale(item) {
    var t = findTag(item);
    return t ? Number(t.value) : 1; // untagged = assumed 1:1
}

function setScale(item, r) {
    var t = findTag(item) || item.tags.add();
    t.name = TAG;
    t.value = String(r);
}

// base: the scale the items are at now. Omit to use each item's own tag.
function applyScale(items, target, scaleStrokes, base) {
    for (var i = 0; i < items.length; i++) {
        var item = items[i];
        var p = target / (base || getScale(item)) * 100;
        if (Math.abs(p - 100) > 1e-9) {
            item.resize(p, p, true, true, true, true, scaleStrokes ? p : 100, Transformation.CENTER);
        }
        setScale(item, target);
    }
}

function toJSON(o) {
    var a = [];
    for (var k in o) {
        var v = o[k], s;
        if (v === null) s = "null";
        else if (typeof v === "string") s = '"' + v.replace(/["\\]/g, "\\$&") + '"';
        else s = String(v);
        a.push('"' + k + '":' + s);
    }
    return "{" + a.join(",") + "}";
}

// Document ruler unit as a UnitValue unit string; anything unusual falls back to points.
function docUnit() {
    var u = app.activeDocument.rulerUnits;
    if (u === RulerUnits.Millimeters) return "mm";
    if (u === RulerUnits.Centimeters) return "cm";
    if (u === RulerUnits.Inches) return "in";
    if (u === RulerUnits.Pixels) return "px";
    return "pt";
}

function selectedItems() {
    if (!app.documents.length) return "Open a document to start.";
    var sel = app.activeDocument.selection;
    if (sel && sel.typename === "TextRange") return "Press Esc to stop editing text, then select artwork.";
    if (!sel || !sel.length) return "Select artwork to scale.";
    return sel;
}

// -> {ok, count, unit, w, h, cur}; cur is null when the selection mixes scales.
function scaleInfo() {
    var sel = selectedItems();
    if (typeof sel === "string") return toJSON({ ok: false, msg: sel });
    var b = sel[0].geometricBounds, l = b[0], t = b[1], r = b[2], btm = b[3];
    var cur = getScale(sel[0]), mixed = false;
    for (var i = 1; i < sel.length; i++) {
        b = sel[i].geometricBounds;
        l = Math.min(l, b[0]); t = Math.max(t, b[1]); r = Math.max(r, b[2]); btm = Math.min(btm, b[3]);
        if (!mixed && Math.abs(getScale(sel[i]) - cur) > 1e-9) mixed = true; // stop reading tags once mixed
    }
    var unit = docUnit();
    return toJSON({
        ok: true, count: sel.length, unit: unit,
        w: new UnitValue(r - l, "pt").as(unit),
        h: new UnitValue(t - btm, "pt").as(unit),
        cur: mixed ? null : cur
    });
}

// base 0 = each item scales from its own tag.
function scaleApply(target, base, strokes) {
    var sel = selectedItems();
    if (typeof sel === "string") return toJSON({ ok: false, msg: sel });
    try {
        applyScale(sel, target, strokes, base || null);
    } catch (e) {
        return toJSON({ ok: false, msg: "Couldn't scale. Unlock or show the selected items, then try again." });
    }
    return scaleInfo();
}

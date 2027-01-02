"""Short helpers to write a deck spec in Python: shapes, slides, and the spec file itself."""
import json, math, os
def _c(d, **k): d.update({a: b for a, b in k.items() if b is not None}); return d
def _r(v): return round(v, 2)
def R(x, y, w, h, tone=None, label=None, **k): return _c(dict(k="rect", x=_r(x), y=_r(y), w=_r(w), h=_r(h)), tone=tone, label=label, **k)
def D(x, y, w, h, label=None, **k): return R(x, y, w, h, "white", label, dash=True, **k)
def L(x1, y1, x2, y2, tone=None, arrow=False, width=2, **k): return _c(dict(k="line", x1=_r(x1), y1=_r(y1), x2=_r(x2), y2=_r(y2), width=width), tone=tone, arrow=arrow or None, **k)
def A(x1, y1, x2, y2, tone=None, width=2.5, **k): return L(x1, y1, x2, y2, tone, True, width, **k)
def T(x, y, text, bold=None, **k):
    k.setdefault("align", "center"); return _c(dict(k="text", x=_r(x), y=_r(y), text=text), bold=bold, **k)
def TL(x, y, text, bold=None, **k): return T(x, y, text, bold, align="left", **k)
def TR(x, y, text, bold=None, **k): return T(x, y, text, bold, align="right", **k)
def I(x, y, text, **k): return T(x, y, text, italic=True, **k)
def C(x, y, r, tone=None, label=None, **k): return _c(dict(k="circle", cx=_r(x), cy=_r(y), r=r), tone=tone, label=label, **k)
def P(pts, tone=None, **k): return _c(dict(k="poly", pts=[[_r(a), _r(b)] for a, b in pts]), tone=tone, **k)
def V(pts, tone=None, **k): return _c(dict(k="curve", pts=[[_r(a), _r(b)] for a, b in pts]), tone=tone, **k)
def axes(x0, y0, x1, y1, xl=None, yl=None):
    o = [A(x0, y0, x1, y0, width=1.5), A(x0, y0, x0, y1, width=1.5)]
    if xl: o.append(I(x1, y0 + 2, xl, align="right", size=13))
    if yl: o.append(I(x0 + 1, y1 + .3, yl, align="left", size=13))
    return o
def fn(f, a, b, n=24): return [(a + (b - a) * i / n, f(a + (b - a) * i / n)) for i in range(n + 1)]
def part(p, *items):
    o = flat(items)
    for i in o: i["part"] = p
    return o
def flat(v):
    o = []
    for i in v: o += flat(i) if isinstance(i, (list, tuple)) else [i]
    return o
def side(title, *points): return dict(title=title, points=list(points))
def draw(title, items, notes, take=None, sd=None, h=None):
    return _c(dict(type="draw", title=title, w=62 if sd else 100, h=h or (40 if sd or not take else 35), items=flat(items), notes=notes), takeaway=take, side=sd)
def chart(title, kind, notes, **k): return dict(type="chart", chart=kind, title=title, notes=notes, **k)
def table(title, header, rows, notes, take=None, **k): return _c(dict(type="table", title=title, header=header, rows=rows, notes=notes, **k), takeaway=take)
def model(title, take, notes, *items): return dict(title=title, takeaway=take, notes=notes, w=100, h=35, items=flat(items))
def pt(key, title, rule, question, covers, notes, *slides): return dict(key=key, title=title, rule=rule, question=question, notes=notes, covers=covers, slides=list(slides))
def save(deck, title, thesis, mod, parts, case, left=None, **k):
    f = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "specs", "decks", deck + ".json")
    spec = dict(deck=deck, title=title, thesis=thesis, model=mod, parts=parts, case=case, leftOut=left or {}, **k)
    json.dump(spec, open(f, "w"), ensure_ascii=False, indent=1)
    for s in [mod] + [s for p in parts for s in p["slides"]] + case:
        n = len(s["notes"].split())
        if not 45 <= n <= 125: print("notes", n, s["title"])
        if len(s["title"]) > 55: print("long title", s["title"])
    for p in parts:
        if len(p["rule"]) > 52: print("long rule", len(p["rule"]), p["rule"])

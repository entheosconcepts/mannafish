/* Jehovah Java: the cups. Ken, 14 Dec: "different shape coffee mugs, colors, top view or side view for the user to choose",
   "I want to see the update happen automatically". Settings has a Cup section with a live preview; the cups on the screen
   change as soon as a choice is tapped. Each shape is drawn here (no picture files), so any colour can be put on it.
   The three classic cups keep their own pictures and colours. Words go in `box` (parts of the picture). */
(function () {
  var COLORS = [["cream", "Cream", "#fff8ea", "#efe2c8", "#cdb994"], ["sky", "Sky", "#eef7fc", "#cfe3f0", "#9fbfd2"],
    ["sage", "Sage", "#f2f9ee", "#cfe3c8", "#9dbf94"], ["rose", "Rose", "#fff2f3", "#f3cfd2", "#d99aa1"],
    ["butter", "Butter", "#fffbe0", "#f6e8a8", "#d8c46a"], ["lav", "Lavender", "#f6f0fc", "#e0d4f0", "#b9a4d6"],
    ["clay", "Clay", "#f6cfb4", "#e8a07a", "#c4764c"]];
  function col(k) { for (var i = 0; i < COLORS.length; i++) if (COLORS[i][0] === k) return COLORS[i]; return COLORS[0]; }
  function wrap(c, inner, extra) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 200" width="230" height="200"><defs>' +
      '<linearGradient id="c" x1="0" x2="1"><stop offset="0" stop-color="' + c[3] + '"/><stop offset=".35" stop-color="' + c[2] + '"/><stop offset="1" stop-color="' + c[4] + '"/></linearGradient>' +
      '<radialGradient id="k"><stop offset="0" stop-color="#9a6238"/><stop offset="1" stop-color="#4a2814"/></radialGradient>' +
      '<radialGradient id="f" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f7ead6"/><stop offset=".78" stop-color="#f0dcbc"/><stop offset=".9" stop-color="#c8925c"/><stop offset="1" stop-color="#6e3f1e"/></radialGradient>' +
      (extra || "") + "</defs>" + inner + "</svg>";
  }
  function H(x, y, r, c) { return '<path d="M' + x + " " + y + " q" + r + " 0 " + r + " " + r * 0.8 + " t-" + r + " " + r * 0.8 + '" fill="none" stroke="' + c[4] + '" stroke-width="13" stroke-linecap="round"/><path d="M' + x + " " + y + " q" + r + " 0 " + r + " " + r * 0.8 + " t-" + r + " " + r * 0.8 + '" fill="none" stroke="' + c[2] + '" stroke-width="8" stroke-linecap="round"/>'; }
  var SH = '<ellipse cx="115" cy="188" rx="84" ry="8" fill="#000" opacity=".28"/>';
  var SIDE = [
    ["latte", "Tall latte mug", [0.27, 0.28, 0.73, 0.88], function (c) { return SH + H(176, 72, 34, c) + '<path d="M52 40 H178 L168 176 Q166 184 156 184 H74 Q64 184 62 176Z" fill="url(#c)"/><ellipse cx="115" cy="40" rx="63" ry="10" fill="url(#k)"/>'; }],
    ["cappu", "Wide cappuccino cup", [0.22, 0.4, 0.78, 0.77], function (c) { return SH + '<ellipse cx="115" cy="176" rx="104" ry="13" fill="url(#c)"/>' + H(196, 92, 24, c) + '<path d="M22 62 H208 Q200 160 115 170 Q30 160 22 62Z" fill="url(#c)"/><ellipse cx="115" cy="62" rx="93" ry="12" fill="url(#k)"/>'; }],
    ["bowl", "Latte bowl", [0.2, 0.42, 0.8, 0.8], function (c) { return SH + '<path d="M16 66 H214 Q208 174 115 180 Q22 174 16 66Z" fill="url(#c)"/><ellipse cx="115" cy="66" rx="99" ry="14" fill="url(#k)"/>'; }],
    ["barrel", "Round barrel mug", [0.24, 0.3, 0.76, 0.88], function (c) { return SH + H(184, 74, 34, c) + '<path d="M44 44 H186 Q200 112 180 172 Q176 184 164 184 H66 Q54 184 50 172 Q30 112 44 44Z" fill="url(#c)"/><ellipse cx="115" cy="44" rx="71" ry="10" fill="url(#k)"/>'; }],
    ["tumbler", "Plain tumbler", [0.27, 0.36, 0.73, 0.9], function (c) { return SH + '<path d="M46 52 H184 L172 176 Q170 184 160 184 H70 Q60 184 58 176Z" fill="url(#c)"/><ellipse cx="115" cy="52" rx="69" ry="10" fill="url(#k)"/>'; }],
    ["takeaway", "Take-away cup", [0.29, 0.4, 0.71, 0.82], function (c) { return SH + '<path d="M50 50 H180 L166 180 H64Z" fill="url(#c)"/><rect x="38" y="32" width="154" height="20" rx="9" fill="#f6f0e4" stroke="#d8cdb8"/><path d="M54 76 H176 L170 150 H60Z" fill="#fffaf0" opacity=".55"/>'; }]
  ];
  var TOPL = [0.3, 0.27, 0.7, 0.73];
  var TOP = [
    ["tbowl", "Latte bowl", TOPL, function (c) { return '<circle cx="115" cy="100" r="92" fill="' + c[3] + '" stroke="' + c[4] + '" stroke-width="2"/><circle cx="115" cy="100" r="80" fill="url(#c)"/><circle cx="115" cy="100" r="68" fill="url(#f)"/>'; }],
    ["tmugl", "Mug, handle on the left", [0.34, 0.27, 0.74, 0.73], function (c) { return '<path d="M44 78 q-34 0 -34 22 t34 22" fill="none" stroke="' + c[4] + '" stroke-width="15" stroke-linecap="round"/><path d="M44 78 q-34 0 -34 22 t34 22" fill="none" stroke="' + c[2] + '" stroke-width="9" stroke-linecap="round"/><circle cx="125" cy="100" r="82" fill="' + c[3] + '" stroke="' + c[4] + '" stroke-width="2"/><circle cx="125" cy="100" r="74" fill="url(#c)"/><circle cx="125" cy="100" r="66" fill="url(#f)"/>'; }],
    ["tsaucer", "Cup on a big saucer", [0.27, 0.3, 0.64, 0.7], function (c) { return '<circle cx="105" cy="100" r="92" fill="' + c[3] + '" stroke="' + c[4] + '" stroke-width="2"/><circle cx="105" cy="100" r="64" fill="url(#c)"/><path d="M162 100 q40 -2 52 0" stroke="' + c[4] + '" stroke-width="16" stroke-linecap="round"/><path d="M162 100 q40 -2 52 0" stroke="' + c[2] + '" stroke-width="10" stroke-linecap="round"/><circle cx="105" cy="100" r="54" fill="url(#f)"/>'; }]
  ];
  var BOX0 = [0.21, 0.25, 0.66, 0.75];
  var ORIG = [1, 2, 3].map(function (n) { return ["o" + n, "Classic " + n, BOX0, null, "/jehovahjava/cup-" + n + ".svg"]; });
  function shapes(view) { return view === "side" ? SIDE : ORIG.concat(TOP); }
  function get(k, d) { try { return localStorage.getItem("jj_cup_" + k) || d; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem("jj_cup_" + k, v); } catch (e) {} }
  function uri(s, color) { var c = col(color); return "data:image/svg+xml;utf8," + encodeURIComponent(wrap(c, s[3](c))); }
  /* Ken, 14 Dec: the words follow the cup\u2019s taper: how far in each side the words stay at the top and at the bottom of the box */
  var TAPER = { cappu: [0, 0.18], bowl: [0, 0.12], tumbler: [0, 0.05] };
  function one(s, color) { return { src: s[4] || uri(s, color), ar: 1.15, box: s[2], taper: TAPER[s[0]] || null }; }
  function state() { var v = get("view", "top"); return { view: v === "side" ? "side" : "top", shape: get("shape", "orig"), color: get("color", "cream") }; }
  function pool(st) {
    var all = shapes(st.view);
    if (st.shape === "all") return all;
    if (st.shape === "orig" && st.view === "top") return ORIG;
    var f = all.filter(function (s) { return s[0] === st.shape; });
    return f.length ? f : (st.view === "side" ? SIDE : ORIG);
  }
  function pick(i) {
    var st = state(), p = pool(st), s = p[i % p.length], c = st.color === "mixed" ? COLORS[i % COLORS.length][0] : st.color;
    return one(s, c);
  }
  /* put the new choice on cups already on the screen */
  function refresh() {
    var st = state(), p = pool(st), n = 0;
    [].forEach.call(document.querySelectorAll("#field .k"), function (el) {
      var k = pick(n++), im = el.querySelector("img"), w = el.querySelector(".w");
      if (im) im.src = k.src;
      if (w) { if (k.taper) w.dataset.taper = k.taper.join(","); else delete w.dataset.taper; w.style.left = k.box[0] * 100 + "%"; w.style.top = k.box[1] * 100 + "%"; w.style.width = (k.box[2] - k.box[0]) * 100 + "%"; w.style.height = (k.box[3] - k.box[1]) * 100 + "%"; if (window.__fit) window.__fit(w); }
    });
  }
  function mount() {
    var root = document.getElementById("cupSet"); if (!root) return;
    var style = document.createElement("style");
    style.textContent = "#cupSet .opts{margin-bottom:8px}#cupSet .sw{width:38px;height:38px;border-radius:50%;padding:0;border:2px solid #c9a24a}#cupSet .sw.on{box-shadow:0 0 0 3px #e0a800}" +
      "#cupSet .shp{display:flex;align-items:center;gap:8px}#cupSet .shp img{width:54px;height:47px}#cupSet .prev{position:relative;width:230px;max-width:70%;margin:6px auto 12px;background:rgba(60,35,20,.88);border-radius:14px;padding:10px}" +
      "#cupSet .prev .pw{position:absolute;display:flex;align-items:center;justify-content:center;text-align:center;font:600 12px/1.2 Georgia,serif;color:#3a1d00}#cupSet .prev img{width:100%;display:block}";
    document.head.appendChild(style);
    function draw() {
      var st = state(), p = shapes(st.view), cur = pool(st)[0], k = one(cur, st.color === "mixed" ? "cream" : st.color), fixed = !!cur[4];
      var h = '<div class="opts"><button data-v="side"' + (st.view === "side" ? ' class="on"' : "") + '>Side view</button><button data-v="top"' + (st.view === "top" ? ' class="on"' : "") + ">Top view</button></div>";
      h += '<div class="opts">' + (st.view === "top" ? '<button data-s="orig"' + (st.shape === "orig" ? ' class="on"' : "") + ">The three classic cups</button>" : "") +
        '<button data-s="all"' + (st.shape === "all" ? ' class="on"' : "") + ">All shapes</button></div><div class=\"opts\">";
      p.forEach(function (s) { if (s[4] && st.view === "top") return; h += '<button class="shp' + (st.shape === s[0] ? " on" : "") + '" data-s="' + s[0] + '"><img alt="" src="' + one(s, st.color === "mixed" ? "cream" : st.color).src + '">' + s[1] + "</button>"; });
      h += '</div><div class="opts">' + COLORS.map(function (c) { return '<button class="sw' + (st.color === c[0] ? " on" : "") + '" data-c="' + c[0] + '" title="' + c[1] + '" aria-label="' + c[1] + '" style="background:' + c[3] + '"></button>'; }).join("") +
        '<button data-c="mixed"' + (st.color === "mixed" ? ' class="on"' : "") + ">Mixed colors</button></div>";
      h += '<div class="prev"><img alt="" src="' + k.src + '"><div class="pw" style="left:' + k.box[0] * 100 + "%;top:" + k.box[1] * 100 + "%;width:" + (k.box[2] - k.box[0]) * 100 + "%;height:" + (k.box[3] - k.box[1]) * 100 + '%">The Lord is my shepherd</div></div>';
      if (fixed && st.shape !== "all") h += '<div class="note">The classic cups keep their own colors. Colors work on the other shapes.</div>';
      root.innerHTML = h;
    }
    root.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.v) { put("view", b.dataset.v); put("shape", b.dataset.v === "side" ? "all" : "orig"); }
      else if (b.dataset.s) put("shape", b.dataset.s);
      else if (b.dataset.c) put("color", b.dataset.c);
      draw(); refresh();
    });
    draw();
  }
  window.JCUP = { pick: pick, refresh: refresh, COLORS: COLORS, shapes: shapes, state: state };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();

// build_rain_app.js -- writes refreshingrain/index.html, the Refreshing Rain phone app, from popcorn/app/index.html.
//
// Ken, 9 Dec 2026: "I'd like to do giant raindrops. Different sizes. But I want it to still look like rain, and I want
// to call this one Inspire Rain ... This will be a different series." Then, of the three looks drawn for him: "I like the
// glass rain, number 1, but make it Israel blue and white, and spell it inspire, and then the word R-A-I-N" -- and "with
// the same testimonies and scriptures." So: Refreshing Rain, clear glass drops on Israel-flag blue (#0038b8) with two white
// stripes, rain falling behind. Then, 9 Dec: "the background for the rain does not have to be Israel blue. I was just
// thinking just the name up top like you had it on the first image. I like the darker blue background. That was beautiful."
// So the background is the first look's dark night blue again, no stripes, and the name is white with "Rain" in blue. It reads the SAME data.js as Popcorn (/popcorn/app/data.js), so a testimony added for
// Popcorn shows here too. Every feature (Scripture | drop | Testimony, the reader, Back/Pause/Skip/Stop, Settings, the
// background music, no repeats) is Popcorn's own code, made from popcorn/app/index.html so the two never drift.
// Run after any change to popcorn/app/index.html (build_popcorn_app.js runs it too). Settings are kept apart (ir_ keys).
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..");
let h = fs.readFileSync(path.join(ROOT, "popcorn/app/index.html"), "utf8");
function one(a, b) { const n = h.split(a).length - 1; if (n !== 1) throw new Error("rain swap found " + n + "x: " + a.slice(0, 60)); h = h.replace(a, () => b); }
function all(a, b) { if (h.indexOf(a) < 0) throw new Error("rain swap missing: " + a); h = h.split(a).join(b); }
const IB = "#0038b8", DEEP = "#002a8a", NIGHT = "#0b1a2e", DUSK = "#22405e", SKY = "#8fd0ff";
// the head
one("<title>Prophetic Popcorn</title>", "<title>Refreshing Rain</title>");
one('content="Scripture, testimonies and a little joy, one kernel at a time."', 'content="Scripture and testimony, falling like rain."');
one('<meta name="theme-color" content="#7a1a1a">', '<meta name="theme-color" content="' + NIGHT + '">');
one('<meta name="apple-mobile-web-app-title" content="Popcorn">', '<meta name="apple-mobile-web-app-title" content="Refreshing Rain">');
const c0 = h.indexOf("<!--\n  Prophetic Popcorn, the phone preview"), c1 = h.indexOf("-->", c0) + 3;
if (c0 < 0 || c1 < 3) throw new Error("rain: popcorn comment block not found");
h = h.slice(0, c0) + "<!-- Refreshing Rain: made by tools/build_rain_app.js from popcorn/app/index.html -- do not edit by hand. See that script for what Ken asked. -->" + h.slice(c1);
// colours: Popcorn's red, gold and cream become Israel blue and white
one(":root{--bg1:#7a1a1a;--bg2:#2a0d0d;--ink:#2b1a0e;", ":root{--bg1:" + DUSK + ";--bg2:" + NIGHT + ";--ink:#ffffff;");
all("#3a1d00", DEEP); all("#ffd66b", "#ffffff"); all("#fff8e6", "#ffffff"); all("#c9a24a", "#9db6ea"); all("#e0a800", IB);
all("#7a1a1a", IB); all("rgba(20,6,6,.85)", "rgba(11,26,46,.9)"); all("rgba(20,6,6,0)", "rgba(11,26,46,0)");
const CSS = `
/* Refreshing Rain */
#rain{position:fixed;inset:0;z-index:1;pointer-events:none}
body{background:linear-gradient(to bottom,${NIGHT},${DUSK})}
header h1{font-family:Georgia,"Times New Roman",serif;font-size:27px;letter-spacing:.01em}
header p{text-transform:uppercase;letter-spacing:.16em;font-size:11.5px}
header h1 span{color:${SKY}}
/* a drop falls into place, then drips away */
.k{transform:translate(-50%,-50%) translateY(-75vh) scale(var(--sc,1));transition:transform .75s cubic-bezier(.55,0,.6,1.18),opacity .35s,left .35s,top .35s}
.k.out{transform:translate(-50%,-50%) translateY(60px) scale(calc(var(--sc,1) * .85));opacity:0;transition:transform .3s,opacity .3s}
.k img{filter:drop-shadow(0 8px 16px rgba(0,8,24,.55))}
/* the photographed drops are pale, so the words are dark blue on them */
.k .w{color:#0b2a55;text-shadow:0 1px 2px rgba(255,255,255,.7)}
.k .w .r{color:#1f5fae}
.k .x,.k .say{top:34%}
.k .x{right:0}.k .say{left:0;background:rgba(255,255,255,.9);color:${IB}}
#sets .opts button.on{background:${IB};border-color:${IB};color:#fff}
#pop{display:flex;align-items:center;justify-content:center}
#pop svg{width:40px;height:50px}
#mus.on{color:${IB}}
/* the scene behind the rain (Ken, 9 Dec: spring rain with the sun breaking through, rolling hills, a forest, a tree by a stream) */
html[data-day] header h1{color:#0b2a55}
html[data-day] header h1 span{color:#1f6fc0}
html[data-day] header p{color:#0b2a55}
@media (prefers-reduced-motion:reduce){.k{transition:opacity .3s,left .35s,top .35s;transform:translate(-50%,-50%) scale(var(--sc,1))}}
</style>`;
one("\n</style>", CSS);
// the body: words the person sees (the code's own names, D.kernels and the rest, stay as they are)
const b0 = h.indexOf("<body>"), b1 = h.indexOf('<script src="data.js">');
let body = h.slice(b0, b1);
body = body.replace("<header><h1>Prophetic Popcorn</h1><p>Scripture and testimony</p></header>", '<canvas id="rain" aria-hidden="true"></canvas><header><h1>Refreshing <span>Rain</span></h1><p>Scripture and testimony</p></header>');
if (body.indexOf('<canvas id="rain"') < 0) throw new Error("rain: header not found");
body = body.replace(/Clear every kernel off the screen/, "Clear every drop off the screen").replace(/kernels/g, "drops").replace(/kernel/g, "drop")
  .replace(/Popcorn/g, "Refreshing Rain").replace(/Pop one and read/g, "Let one fall and read").replace(/Pop one scripture/g, "Let one scripture fall")
  .replace(/Pop one testimony/g, "Let one testimony fall").replace(/Pop one: a scripture or a testimony/g, "Let one fall: a scripture or a testimony")
  .replace(/Pop only/g, "Show only").replace(/Pop a mix/g, "Show a mix");
const ICON = '<svg viewBox="0 0 120 150" aria-hidden="true"><path d="M60 4 C68 32 114 62 114 100 C114 129 90 147 60 147 C30 147 6 129 6 100 C6 62 52 32 60 4 Z" fill="' + IB + '"/><ellipse cx="36" cy="92" rx="8" ry="18" fill="#fff" opacity=".7" transform="rotate(22 36 92)"/></svg>';
const p0 = body.split('aria-label="Pop">🍿</button>').length - 1;
if (p0 !== 1) throw new Error("rain: popcorn button not found");
body = body.replace('aria-label="Pop">🍿</button>', 'aria-label="Rain">' + ICON + "</button>");
body = body.replace('<div class="note">The picture in the background.</div>', '<div class="note">The picture behind the rain.</div>');
h = h.slice(0, b0) + body + h.slice(b1);
// the same words as Popcorn; three glass drops take the place of the kernel pictures
// box = where the words go: the round part of the drop (left, top, right, bottom, as parts of the picture)
// Ken, 9 Dec, sending three photographs of clear raindrops: "maybe use these raindrops ... They could be stretched a little bit.
// They're a little round." They are cut to the drop and made 15% taller (refreshingrain/drop-1.webp to -3.webp). ar = width / height.
const DROPS = [[1, 0.61], [2, 0.591], [3, 0.633]].map(([n, ar]) => ({ src: "/refreshingrain/drop-" + n + ".webp", ar: ar, box: [0.15, 0.42, 0.85, 0.9] }));
one('<script src="data.js"></script>', '<script src="/popcorn/app/data.js"></script>\n<script>window.POPCORN.kernels = ' + JSON.stringify(DROPS) + ";</script>");
// the drops sit above the buttons' shaded strip, not behind it (Popcorn stops at the buttons themselves)
one('document.querySelector("footer .row").getBoundingClientRect().top - 4', 'document.querySelector("footer").getBoundingClientRect().top - 2');
// (a tall drop is shrunk to fit first, then placed: Popcorn's own page does that now too, 9 Dec)
// the background starts as gentle rain here (Ken, 9 Dec: "one of the musical backgrounds sound like rain ... a gentle rain")
one('store.get("pp_music_kind", "theater")', 'store.get("pp_music_kind", "spring")');
// Ken, 9 Dec, on Refreshing Rain: "when I push when I want to hear testimonies ... it's playing popcorn stuff too." Popcorn's Movie
// theater sound has popcorn popping in it, and it was offered here too. It is Popcorn's own sound, so Refreshing Rain no longer has
// it. In its place: Spring rain, the gentle rain with the nature walk's birds, breeze and brook ("for daytime ... birdsong, a
// breeze through leaves, a gentle stream ... instead of crickets"). It is the first choice here now.
one('var SOUNDS = [["theater", "Movie theater"], ["music", "Calm music"], ["rain", "Gentle rain"],', 'var SOUNDS = [["spring", "Spring rain"], ["music", "Calm music"], ["rain", "Gentle rain"],');
one('nature: ["nature"], theater: ["theater"] };', 'nature: ["nature"], spring: ["rain", "nature"] };');
one('if (!LAYERS[kind]) kind = "theater";', 'if (!LAYERS[kind]) kind = "spring";');
all("between kernels", "between drops");
// the scenes: Night (the dark blue) in place of Popcorn's red, and Spring rain first (Ken, 9 Dec: "a spring rain ... not like a
// thunderstorm look")
one('var SCENE_FIRST = ["theater", "Popcorn red", "the first look"], SCENE_START = "theater";', 'var SCENE_FIRST = null, SCENE_START = "spring";');
one("' in the background\"' + (s[0] === cur", "' behind the rain\"' + (s[0] === cur");
// kept on the phone apart from Popcorn's
// Ken, 9 Dec 2026: "what you do for one, you do for the others ... I want all three of them to have the three options for the word of
// the prophets, Bible scripture, and testimonies." Refreshing Rain names the three for rain: Morning Dew (the Spirit-inspired quotes),
// Showers of Blessing (Scripture; Ezekiel 34:26) and Latter Rain (the Word of the Prophets; Joel 2:23), gentlest to heaviest.
one('var BRAND = { app: "Prophetic Popcorn", one: "kernel", many: "kernels", sound: "movie theater sounds", icon: "🍿",',
    'var BRAND = { app: "Refreshing Rain", one: "drop", many: "drops", sound: "rain sounds", icon: "🌦️",');
one('t: ["Overcomer\'s Blend", "Sweet · Spirit-inspired quotes", "something sweet"], s: ["Golden Butter", "Classic · Scripture & Prophets", "the classic"],',
    't: ["Overcomer\'s Blend", "Gentle · Spirit-inspired quotes", "a gentle dew"], s: ["Showers of Blessing", "Steady · Scripture & Prophets", "a steady shower"],');
one('p: ["Fire Popped", "Hot · Word of the Prophets", "something with fire"],', 'p: ["Latter Rain", "Heavy · Word of the Prophets", "the heavy rain"],');
one('hello: "Welcome to Prophetic Popcorn. Grab a seat. The show is about to begin.", ready: "Your popcorn is ready", bye: "Now sit back, and enjoy the show." };',
    'hello: "Welcome to Refreshing Rain. Times of refreshing, from the presence of the Lord.", ready: "Times of refreshing", bye: "Now rest, and let it rain." };');
one(':root{--b1:#ffe7a3;--b1i:#4a2a02;--b2:#e8b830;--b2i:#3b1e02;--b3:#9c1c12;--b3i:#ffe9b0;--b3e:#ffcf4a}',
    ':root{--b1:#e3f2ff;--b1i:#0b2a4a;--b2:#4a90c8;--b2i:#ffffff;--b3:#12305a;--b3i:#e3f2ff;--b3e:#9fd3ff}');
all('"pp_', '"ir_');
// the rain behind it all: thin streaks falling at a slant, and a few small drops; still for people who turn motion off
const RAIN = `<script>
(function () {
  var cv = document.getElementById("rain"), cx = cv.getContext && cv.getContext("2d"); if (!cx) return;
  var W = 0, H = 0, R = Math.min(2, window.devicePixelRatio || 1), streaks = [], drops = [];
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function size() { W = innerWidth; H = innerHeight; cv.width = W * R; cv.height = H * R; cv.style.width = W + "px"; cv.style.height = H + "px"; cx.setTransform(R, 0, 0, R, 0, 0); }
  function streak(y) { return { x: Math.random() * W * 1.2, y: y == null ? Math.random() * H : y, l: 16 + Math.random() * 34, v: 7 + Math.random() * 8, a: 0.18 + Math.random() * 0.4, w: 0.7 + Math.random() * 1.1 }; }
  function drop(y) { return { x: Math.random() * W, y: y == null ? Math.random() * H : y, s: 4 + Math.random() * 7, v: 1.2 + Math.random() * 2.2, a: 0.25 + Math.random() * 0.35 }; }
  size(); addEventListener("resize", size);
  for (var i = 0; i < 110; i++) streaks.push(streak());
  for (var j = 0; j < 16; j++) drops.push(drop());
  function shape(d) { var s = d.s; cx.beginPath(); cx.moveTo(d.x, d.y - s * 1.4);
    cx.bezierCurveTo(d.x + s * 0.2, d.y - s * 0.8, d.x + s, d.y - s * 0.2, d.x + s, d.y + s * 0.3);
    cx.bezierCurveTo(d.x + s, d.y + s * 0.9, d.x + s * 0.5, d.y + s * 1.2, d.x, d.y + s * 1.2);
    cx.bezierCurveTo(d.x - s * 0.5, d.y + s * 1.2, d.x - s, d.y + s * 0.9, d.x - s, d.y + s * 0.3);
    cx.bezierCurveTo(d.x - s, d.y - s * 0.2, d.x - s * 0.2, d.y - s * 0.8, d.x, d.y - s * 1.4); cx.fill(); }
  function frame() {
    var day = document.documentElement.hasAttribute("data-day");
    cx.clearRect(0, 0, W, H); cx.lineCap = "round"; cx.strokeStyle = day ? "#5f88b0" : "#bfe1ff";
    streaks.forEach(function (s, k) { cx.globalAlpha = s.a; cx.lineWidth = s.w; cx.beginPath(); cx.moveTo(s.x, s.y); cx.lineTo(s.x - s.l * 0.18, s.y + s.l); cx.stroke();
      if (!still) { s.y += s.v; s.x -= s.v * 0.18; if (s.y > H) streaks[k] = streak(-40); } });
    cx.fillStyle = day ? "#ffffff" : "#d6eeff";
    drops.forEach(function (d, k) { cx.globalAlpha = d.a; shape(d); if (!still) { d.y += d.v; if (d.y > H + 20) drops[k] = drop(-20); } });
    cx.globalAlpha = 1;
    if (!still) requestAnimationFrame(frame);
  }
  frame();
})();
</script>
</body>`;
one("\n</body>", RAIN);
fs.mkdirSync(path.join(ROOT, "refreshingrain"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "refreshingrain/index.html"), h);
fs.writeFileSync(path.join(ROOT, "refreshingrain/manifest.webmanifest"), JSON.stringify({ name: "Refreshing Rain", short_name: "Refreshing Rain",
  start_url: "/refreshingrain/", scope: "/refreshingrain/", display: "standalone", background_color: NIGHT, theme_color: NIGHT,
  icons: [{ src: "icon-192.png", sizes: "192x192", type: "image/png" }, { src: "icon-512.png", sizes: "512x512", type: "image/png" }] }, null, 2) + "\n");
// the three glass drops: the same clear drop with the light caught a little differently
const PATH = "M60 4 C68 32 114 62 114 100 C114 129 90 147 60 147 C30 147 6 129 6 100 C6 62 52 32 60 4 Z";
[[0.24, 36, 92, 22], [0.30, 84, 90, -22], [0.20, 38, 96, 18]].forEach(([tint, hx, hy, rot], i) => {
  fs.writeFileSync(path.join(ROOT, "refreshingrain/drop-" + (i + 1) + ".svg"),
`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 150" width="120" height="150">
<defs><radialGradient id="g" cx="0.42" cy="0.7" r="0.62"><stop offset="0" stop-color="#ffffff" stop-opacity="${tint}"/><stop offset=".7" stop-color="#9fd0ff" stop-opacity=".14"/><stop offset="1" stop-color="#ffffff" stop-opacity=".42"/></radialGradient>
<linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#001326" stop-opacity=".45"/></linearGradient></defs>
<path d="${PATH}" fill="url(#g)" stroke="#e6f5ff" stroke-opacity=".8" stroke-width="2.2"/>
<path d="${PATH}" fill="url(#s)"/>
<ellipse cx="${hx}" cy="${hy}" rx="8" ry="19" fill="#fff" opacity=".55" transform="rotate(${rot} ${hx} ${hy})"/>
<ellipse cx="${120 - hx + 6}" cy="134" rx="14" ry="4" fill="#fff" opacity=".25" transform="rotate(${-rot} ${120 - hx + 6} 134)"/>
</svg>
`);
});
console.log("refreshingrain/index.html written,", h.length, "bytes");

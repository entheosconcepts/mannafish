// build_java_app.js -- writes jehovahjava/index.html, the Jehovah Java phone app, from popcorn/app/index.html.
//
// Ken, 9 Dec 2026: "Let's do one called Jehovah Java." Another one in the series with Prophetic Popcorn and InspireRain:
// the same scriptures and testimonies (it reads /popcorn/app/data.js), every Popcorn feature, but each word is served in
// a cup of coffee seen from above, the words on the foam, in a warm coffee shop. The sound starts as a coffee shop (the
// room, quiet talk, a cup set down now and then, the espresso machine, soft music), and the steam rises behind it all.
// Made from popcorn/app/index.html so the three never drift. Run after any change to it (build_popcorn_app.js runs it too).
// Settings are kept apart (jj_ keys).
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..");
let h = fs.readFileSync(path.join(ROOT, "popcorn/app/index.html"), "utf8");
function one(a, b) { const n = h.split(a).length - 1; if (n !== 1) throw new Error("java swap found " + n + "x: " + a.slice(0, 60)); h = h.replace(a, () => b); }
function all(a, b) { if (h.indexOf(a) < 0) throw new Error("java swap missing: " + a); h = h.split(a).join(b); }
const ROAST = "#6b4226", DARK = "#1e120b", CREAM = "#f6dfb8", CARAMEL = "#c27c38";
// the head
one("<title>Prophetic Popcorn</title>", "<title>Jehovah Java</title>");
one('content="Scripture, testimonies and a little joy, one kernel at a time."', 'content="Scripture and testimony, one cup at a time."');
one('<meta name="theme-color" content="#7a1a1a">', '<meta name="theme-color" content="' + DARK + '">');
one('<meta name="apple-mobile-web-app-title" content="Popcorn">', '<meta name="apple-mobile-web-app-title" content="Jehovah Java">');
const c0 = h.indexOf("<!--\n  Prophetic Popcorn, the phone preview"), c1 = h.indexOf("-->", c0) + 3;
if (c0 < 0 || c1 < 3) throw new Error("java: popcorn comment block not found");
h = h.slice(0, c0) + "<!-- Jehovah Java: made by tools/build_java_app.js from popcorn/app/index.html -- do not edit by hand. See that script for what Ken asked. -->" + h.slice(c1);
// colours: Popcorn's red and gold become dark roast and cream
one(":root{--bg1:#7a1a1a;--bg2:#2a0d0d;", ":root{--bg1:" + ROAST + ";--bg2:" + DARK + ";");
all("#ffd66b", CREAM); all("#e0a800", CARAMEL); all("#7a1a1a", ROAST); all("rgba(20,6,6,.85)", "rgba(30,18,11,.88)"); all("rgba(20,6,6,0)", "rgba(30,18,11,0)");
const CSS = `
/* Jehovah Java */
#steam{position:fixed;inset:0;z-index:1;pointer-events:none}
header h1{font-family:Georgia,"Times New Roman",serif;font-size:27px;letter-spacing:.01em;font-weight:700}
header h1 span{color:${CARAMEL}}
header p{text-transform:uppercase;letter-spacing:.16em;font-size:11.5px}
html[data-day] header h1 span{color:#8a4b17}
/* a cup is set down: it comes in from a little above and settles */
.k{transform:translate(-50%,-50%) translateY(-30px) scale(calc(var(--sc,1) * .92));transition:transform .5s cubic-bezier(.2,1.2,.4,1),opacity .35s,left .35s,top .35s}
.k img{filter:drop-shadow(0 10px 18px rgba(0,0,0,.5))}
/* Ken, 9 Dec: "with a coffee cup, and show some ... steam coming up from the coffee cup": each cup has its own steam, two soft
   curls rising off the top of the cup and fading, so it never covers the words */
.k::before,.k::after{content:"";position:absolute;left:24%;bottom:84%;width:34%;height:46%;pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 160'%3E%3Cg fill='none' stroke='white' stroke-linecap='round' stroke-width='7'%3E%3Cpath d='M30 160 C 10 130, 50 110, 30 80 S 40 30, 28 0' opacity='.75'/%3E%3Cpath d='M62 160 C 42 125, 84 105, 62 72 S 74 28, 60 6' opacity='.9'/%3E%3Cpath d='M94 160 C 76 132, 114 112, 94 84 S 104 40, 92 10' opacity='.7'/%3E%3C/g%3E%3C/svg%3E") center bottom/contain no-repeat;
  filter:blur(2.5px);opacity:0;animation:cupsteam 3.6s ease-out infinite}
.k::after{left:36%;animation-delay:1.8s;width:28%}
@keyframes cupsteam{0%{opacity:0;transform:translateY(18%) scaleY(.7)}25%{opacity:.85}100%{opacity:0;transform:translateY(-28%) scaleY(1.1)}}
html[data-day] .k::before,html[data-day] .k::after{filter:blur(2.5px) drop-shadow(0 0 3px rgba(90,60,40,.5))}
@media (prefers-reduced-motion:reduce){.k::before,.k::after{animation:none;opacity:.5}}
/* Ken, 9 Dec: "or maybe coffee being poured into the cup, when it changes each verse or each ... saying": each new cup starts with
   a stream of coffee poured in from above, a ripple spreads on the foam, the stream runs out, then the words come up */
.k .pour{position:absolute;left:41%;width:5%;bottom:50%;height:115vh;pointer-events:none;border-radius:0 0 14px 14px;
  background:linear-gradient(to right,#3b1f0e,#7a4421 40%,#c07a3a 52%,#6e3c1c 70%,#3b1f0e);clip-path:inset(0 0 100% 0);animation:pour 1.5s ease-in-out forwards}
@keyframes pour{0%{clip-path:inset(0 0 100% 0)}28%{clip-path:inset(0 0 0 0)}70%{clip-path:inset(0 0 0 0)}100%{clip-path:inset(100% 0 0 0)}}
.k .ripple{position:absolute;left:43.5%;top:50%;width:12%;aspect-ratio:1;border-radius:50%;border:3px solid rgba(110,63,30,.55);pointer-events:none;
  transform:translate(-50%,-50%) scale(.2);opacity:0;animation:ripple 1.1s .45s ease-out 2}
@keyframes ripple{0%{opacity:.9;transform:translate(-50%,-50%) scale(.2)}100%{opacity:0;transform:translate(-50%,-50%) scale(5)}}
.k.pouring .w{opacity:0}
.k.pouring::before,.k.pouring::after{animation-play-state:paused;opacity:0}
@media (prefers-reduced-motion:reduce){.k{transition:opacity .3s,left .35s,top .35s;transform:translate(-50%,-50%) scale(var(--sc,1))}}
</style>`;
one("\n</style>", CSS);
// Ken, 9 Dec 2026: "These are different strengths of coffee: medium, light, and bold ... for the prophetic part, name it Word of the
// Prophets. Call it Morning Star Brew." The three (in the Popcorn page for all three apps) get coffee names and colours here:
// Overcomer's Blend (light: the Spirit-inspired quotes; Revelation 12:11, "the word of their testimony"), Living Word Roast
// (medium: Scripture) and Morning Star Brew (bold: the Word of the Prophets; 2 Peter 1:19).
one('var BRAND = { app: "Prophetic Popcorn", one: "kernel", many: "kernels", sound: "movie theater sounds", icon: "🍿",',
    'var BRAND = { app: "Jehovah Java", one: "cup", many: "cups", sound: "coffee shop sounds", icon: "☕",');
one('t: ["Signature Series Blend", "Sweet · Spirit-inspired quotes", "something sweet"], s: ["Golden Butter", "Classic · Scripture", "the classic"],',
    't: ["Signature Series Blend", "Light · Spirit-inspired quotes", "a light cup"], s: ["Living Word Roast", "Medium · Scripture", "a medium cup"],');
one('p: ["Fire Popped", "Hot · Word of the Prophets", "something with fire"],', 'p: ["Morning Star Brew", "Bold · Word of the Prophets", "a bold cup"],');
one('hello: "Welcome to Prophetic Popcorn. Grab a seat. The show is about to begin.", ready: "Your popcorn is ready", bye: "Now sit back, and enjoy the show." };',
    'hello: "Welcome to Jehovah Java. Pull up a chair, and have a cup of coffee with the Lord.", ready: "Your coffee is ready", bye: "Now sit back, and enjoy your coffee." };');
one(':root{--b1:#ffe7a3;--b1i:#4a2a02;--b2:#e8b830;--b2i:#3b1e02;--b3:#9c1c12;--b3i:#ffe9b0;--b3e:#ffcf4a}',
    ':root{--b1:#d8b48a;--b1i:#3a2210;--b2:#8a5530;--b2i:#fff3e2;--b3:#2a160b;--b3i:#f6dfb8;--b3e:' + CARAMEL + '}');
// the body: the words a person sees
const b0 = h.indexOf("<body>"), b1 = h.indexOf('<script src="data.js">');
let body = h.slice(b0, b1);
const head0 = "<header><h1>Prophetic Popcorn</h1><p>Scripture and testimony</p></header>";
if (body.split(head0).length !== 2) throw new Error("java: header not found");
body = body.replace(head0, '<canvas id="steam" aria-hidden="true"></canvas><header><h1>Jehovah <span>Java</span></h1><p>Scripture and testimony</p></header>');
body = body.replace(/Clear every kernel off the screen/, "Clear every cup off the screen").replace(/kernels/g, "cups").replace(/kernel/g, "cup")
  .replace(/Prophetic Popcorn/g, "Jehovah Java").replace(/Popcorn/g, "Jehovah Java").replace(/Pop one and read/g, "Pour one and read").replace(/Pop one scripture/g, "Pour one scripture")
  .replace(/Pop one testimony/g, "Pour one testimony").replace(/Pop one: a scripture or a testimony/g, "Pour one: a scripture or a testimony")
  .replace(/Pop only/g, "Show only").replace(/Pop a mix/g, "Show a mix");
const ICON = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M24 6c-3 4 3 6 0 10M32 4c-3 4 3 6 0 10M40 6c-3 4 3 6 0 10" stroke="' + CARAMEL + '" stroke-width="3" fill="none" stroke-linecap="round"/>' +
  '<path d="M10 22h40v14c0 11-9 20-20 20S10 47 10 36z" fill="' + ROAST + '"/><path d="M50 26h3a7 7 0 0 1 0 14h-4" stroke="' + ROAST + '" stroke-width="4" fill="none"/><ellipse cx="30" cy="22" rx="20" ry="4" fill="#3b2314"/></svg>';
const p0 = body.split('aria-label="Pop">🍿</button>').length - 1;
if (p0 !== 1) throw new Error("java: popcorn button not found");
body = body.replace('aria-label="Pop">🍿</button>', 'aria-label="Pour">' + ICON + "</button>");
h = h.slice(0, b0) + body + h.slice(b1);
// three mugs seen from the side: the words go on the body of the mug (box = left, top, right, bottom, as parts of the picture)
// Ken, 9 Dec: "turn the cup sideways so it looks like the scripture is actually written on the side of the coffee cup": a mug seen from the side, the words printed on its body
// Ken, 10 Dec: "I thought you were going to give me different sizes and shapes, and they're all the same coffee cup. Let's go back to the way it was originally, being poured into the top of the coffee cup." Back to the three cups seen from above (kept in java-cups-original/).
const CUPS = [1, 2, 3].map(n => ({ src: "/jehovahjava/cup-" + n + ".svg", ar: 1.15, box: [0.21, 0.25, 0.66, 0.75] }));
one('<script src="data.js"></script>', '<script src="/popcorn/app/data.js"></script>\n<script>window.POPCORN.kernels = ' + JSON.stringify(CUPS) + ";</script>");
// Ken, 14 Dec: cup shapes, side or top view, colours, with a live preview in Settings (jehovahjava/cups.js)
one('<script src="/popcorn/app/data.js"></script>', '<script src="/popcorn/app/data.js"></script>\n<script src="/jehovahjava/cups.js"></script>');
one('var ker = D.kernels[turn.k], it = forced || nextItem(only);', 'var ker = (window.JCUP ? JCUP.pick(turn.k) : D.kernels[turn.k]), it = forced || nextItem(only);');
one('<h3>Voice</h3>', '<h3>Cup</h3>\n  <div id="cupSet"></div>\n  <div class="note">Pick the cup, side or top view, and its color. The cups on the screen change at once.</div>\n  <h3>Voice</h3>');
one('document.querySelector("footer .row").getBoundingClientRect().top - 4', 'document.querySelector("footer").getBoundingClientRect().top - 2');
all("between kernels", "between cups");
// the sound: a coffee shop first. Popcorn's movie theater (popping popcorn) is its own, so it is not offered here.
one('store.get("pp_music_kind", "theater")', 'store.get("pp_music_kind", "cafe")');
one('var SOUNDS = [["theater", "Movie theater"],', 'var SOUNDS = [["cafe", "Coffee shop"],');
one('if (!LAYERS[kind]) kind = "theater";', 'if (!LAYERS[kind]) kind = "cafe";');
one('SOUNDS.push(["wind", "Wind in the trees"], ["birds", "Morning birds"], ["brook", "Babbling brook"]);', `SOUNDS.push(["wind", "Wind in the trees"], ["birds", "Morning birds"], ["brook", "Babbling brook"]);
  // a coffee shop: the low sound of the room, quiet talk across it, a cup set on a saucer now and then, the espresso machine
  // once in a while, and the calm music under it all
  LAYERS.cafe = ["cafe", "music"];
  MAKERS.cafe = function (c, dest) {
    var t = c.currentTime + 0.05, brown = noiseBuf(c, 4, true), white = noiseBuf(c, 4, false);
    loopNoise(c, brown, "lowpass", 260, 0.5, 0.12, dest, t);
    var talk = loopNoise(c, brown, "bandpass", 520, 1.1, 0.08, dest, t), talk2 = loopNoise(c, white, "bandpass", 900, 2.2, 0.01, dest, t);
    function clink(at) { var f = 2400 + Math.random() * 1400, p = Math.random() * 1.4 - 0.7;
      [[f, 0.03, 0.35], [f * 1.5, 0.015, 0.25]].forEach(function (x) { var o = c.createOscillator(), g = c.createGain(); o.type = "sine"; o.frequency.value = x[0];
        g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(x[1], at + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, at + x[2]);
        o.connect(g); panTo(c, g, dest, p); o.start(at); o.stop(at + x[2] + 0.02); }); }
    function steamer(at) { var s = c.createBufferSource(); s.buffer = white; var f = c.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 3000;
      var g = c.createGain(), len = 2 + Math.random() * 2; g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(0.03, at + 0.4);
      g.gain.setValueAtTime(0.03, at + len - 0.6); g.gain.exponentialRampToValueAtTime(0.0001, at + len); s.connect(f); f.connect(g); panTo(c, g, dest, 0.5);
      s.start(at, Math.random()); s.stop(at + len + 0.05); }
    return function schedule(until) {
      if (t < c.currentTime) t = c.currentTime + 0.05;
      while (t < until) {
        talk.gain.setTargetAtTime(0.06 + Math.random() * 0.05, t, 0.8); talk2.gain.setTargetAtTime(0.005 + Math.random() * 0.01, t, 0.5);
        if (Math.random() < 0.06) clink(t + Math.random() * 0.5);
        if (Math.random() < 0.006) steamer(t + Math.random() * 0.5);
        t += 0.5;
      }
    };
  };
  LAYERS.theater = ["cafe"]; MAKERS.theater = MAKERS.cafe;   // anyone who had the theater picked hears the coffee shop`);
one('var SOUNDS = [["cafe", "Coffee shop"],', 'var SOUNDS = [["cafe", "Coffee shop"],');   // (checks the swap above took)
one('n === "theater" ? 1.6 :', 'n === "theater" || n === "cafe" ? 1.6 :');
// the scenes: a coffee shop first, then the curtains and the outdoor ones
one('var SCENE_FIRST = ["theater", "Popcorn red", "the first look"], SCENE_START = "theater";', 'var SCENE_FIRST = ["cafe", "Coffee shop", "warm and cozy"], SCENE_START = "cafe";');
one('var DARK = { curtains: 1 };', 'var DARK = { curtains: 1, cafe: 1 };');
one('[SCENE_FIRST, ["curtains", "Movie curtains", "red velvet and a lit stage"]].concat(', '[SCENE_FIRST].concat(');
one('b.getAttribute("data-mk") === "theater" && LIST.some(function (s) { return s[0] === "curtains"; })) show("curtains");',
  'b.getAttribute("data-mk") === "cafe") show("cafe");');
// Ken, 9 Dec: "I would like it to start with the music, the coffee shop music as well." The coffee shop music is on from the first visit and starts at the first tap (someone who turned it Off keeps it off).
one('store.get("pp_music", "off") === "on"', 'store.get("pp_music", "off") === "on"'.replace('"off"', '"on"'));
// kept on the phone apart from Popcorn's
all('"pp_', '"jj_');
// Ken, 13 Dec: "If I share Java with somebody ... two buttons and it starts ... a quick introduction, maybe 7 seconds ... automatically
// let it start playing ... if they want to pause it, tell them just to tap the coffee cup." (Wording approved by Ken.) The first Start tap
// now gives a short spoken hello instead of the long tour (the ? button still gives the long tour), starts on the Light roast (the
// testimonies) with the coffee shop music on, and tapping a cup on the screen pauses or resumes the reading.
one('sub.textContent = "Tap Start. " + BRAND.app + " shows you around, then starts reading.";', 'sub.textContent = "Tap Start.";');
one('document.getElementById("ppSkip").addEventListener("click", finish);', `document.getElementById("ppSkip").addEventListener("click", finish);
    var INTRO = "Welcome to Jehovah Java. Signature Series Blend is quotes inspired by the Holy Spirit. Medium roast is Scripture. Bold roast is the Prophets. Creators Blend is your own. To pause, tap the coffee cup.";
    function intro() {
      var my = ++tseq; reader.stop(); startCard.classList.remove("on");
      readKind = "t"; store.set("jj_read", "t"); showRead();   // the Light roast, the testimonies, first
      try { if (music.isOn()) music.arm(); } catch (e) {}   // the phone is unlocked by this tap; the coffee shop music comes in with the first words
      tour.classList.add("on"); cap.textContent = INTRO; place(null);
      speak(INTRO).then(function () { if (my === tseq) finish(); });
    }
    document.getElementById("field").addEventListener("click", function (e) {   // tap a cup: pause, tap again: carry on
      var k = e.target.closest && e.target.closest(".k"); if (!k || e.target.classList.contains("x") || e.target.classList.contains("say")) return;
      if (document.getElementById("rdbar").classList.contains("on")) document.getElementById("rdpause").click();
    }, true);`);
one('if (toured) setPower(true); else run(); });\n    how.addEventListener', 'if (toured) setPower(true); else intro(); });\n    how.addEventListener');
// the steam: soft white wisps rising and fading; still for people who turn motion off
const STEAM = `<script>
(function () {
  var cv = document.getElementById("steam"), cx = cv.getContext && cv.getContext("2d"); if (!cx) return;
  var W = 0, H = 0, R = Math.min(2, window.devicePixelRatio || 1), ws = [];
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function size() { W = innerWidth; H = innerHeight; cv.width = W * R; cv.height = H * R; cv.style.width = W + "px"; cv.style.height = H + "px"; cx.setTransform(R, 0, 0, R, 0, 0); }
  function wisp(y) { return { x: Math.random() * W, y: y == null ? Math.random() * H : y, r: 30 + Math.random() * 60, v: 0.25 + Math.random() * 0.45, a: 0.03 + Math.random() * 0.05, ph: Math.random() * 6.3, sw: 10 + Math.random() * 25 }; }
  size(); addEventListener("resize", size);
  for (var i = 0; i < 22; i++) ws.push(wisp());
  function frame(now) {
    cx.clearRect(0, 0, W, H);
    var day = document.documentElement.hasAttribute("data-day");
    ws.forEach(function (w, k) { var x = w.x + Math.sin((now || 0) / 2400 + w.ph) * w.sw, life = Math.min(1, w.y / H * 1.4);
      var g = cx.createRadialGradient(x, w.y, 0, x, w.y, w.r); g.addColorStop(0, "rgba(255,255,255," + (w.a * life * (day ? 1.4 : 1)) + ")"); g.addColorStop(1, "rgba(255,255,255,0)");
      cx.fillStyle = g; cx.beginPath(); cx.arc(x, w.y, w.r, 0, 6.3); cx.fill();
      if (!still) { w.y -= w.v; w.r += 0.04; if (w.y < -w.r) ws[k] = wisp(H + 60); } });
    if (!still) requestAnimationFrame(frame);
  }
  frame(0);
})();
// the pour: every cup that comes onto the table gets its coffee poured first (not for people who turn motion off)
(function () {
  var field = document.getElementById("field");
  if (!field || !window.MutationObserver || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
  new MutationObserver(function (ms) { ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (k) {
    if (!k.classList || !k.classList.contains("k") || k.querySelector(".pour")) return;
    var p = document.createElement("div"), r = document.createElement("div"); p.className = "pour"; r.className = "ripple";
    k.appendChild(p); k.appendChild(r); k.classList.add("pouring");
    setTimeout(function () { k.classList.remove("pouring"); }, 1250);
    setTimeout(function () { p.remove(); r.remove(); }, 2800);
  }); }); }).observe(field, { childList: true });
})();
</script>
</body>`;
one("\n</body>", STEAM);
fs.mkdirSync(path.join(ROOT, "jehovahjava"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "jehovahjava/index.html"), h);
fs.writeFileSync(path.join(ROOT, "jehovahjava/manifest.webmanifest"), JSON.stringify({ name: "Jehovah Java", short_name: "Jehovah Java",
  start_url: "/jehovahjava/", scope: "/jehovahjava/", display: "standalone", background_color: DARK, theme_color: DARK,
  icons: [{ src: "icon-192.png", sizes: "192x192", type: "image/png" }, { src: "icon-512.png", sizes: "512x512", type: "image/png" }] }, null, 2) + "\n");
// the three cups seen from above (the original look): copied as they are; the side-view mugs tried on 9 Dec are gone
for (let i = 1; i <= 12; i++) { const f = path.join(ROOT, "jehovahjava/cup-" + i + ".svg"); if (i > 3 && fs.existsSync(f)) fs.unlinkSync(f); }
for (let i = 1; i <= 3; i++) fs.copyFileSync(path.join(__dirname, "java-cups-original", "cup-" + i + ".svg"), path.join(ROOT, "jehovahjava/cup-" + i + ".svg"));
console.log("jehovahjava/index.html written,", h.length, "bytes");

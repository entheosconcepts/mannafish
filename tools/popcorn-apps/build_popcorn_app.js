// build_popcorn_app.js -- writes popcorn/app/data.js for the phone preview of Prophetic Popcorn.
//
// Ken, 7 Dec 2026: "build the preview" -- he wants to open Popcorn on his iPhone from a link, add it to his home
// screen, and share the demo with other people while the real app waits on his Apple Developer account.
// The verses, jokes and kernel pictures are the CRM's own (POPCORN_VERSES / POPCORN_JOKES / POPCORN_KERNELS in
// index.html), so the phone shows exactly what the desktop shows. His testimonies live on the server
// (app_settings popcorn_testimonies:ken@majesticawards.com); pass that list as a JSON file:
//   node tools/build_popcorn_app.js testimonies.json
// Run it again after he changes his testimonies or the verses, then commit popcorn/app/data.js.
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const s = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");   // MannaFish's own index.html has no POPCORN_ lists (see below)
function grab(name) {
  const i = s.indexOf("const " + name + " = [");
  if (i < 0) throw new Error("not found: " + name);
  const j = s.indexOf("[", i); let d = 0, k = j;
  for (; k < s.length; k++) { const c = s[k]; if (c === "[") d++; else if (c === "]" && !--d) break; }
  return eval(s.slice(j, k + 1));
}
// In MannaFish (9 Dec) popcorn/app/data.js is a finished snapshot: the CRM's index.html is not here, so the verses, jokes and kernels are only read when it is.
let V = [], J = [], K = [];
try { V = grab("POPCORN_VERSES").map(v => ({ ref: v.ref, text: v.text })); J = grab("POPCORN_JOKES").map(j => ({ text: j.text, punch: j.punch })); K = grab("POPCORN_KERNELS").map(k => ({ src: k.src, ar: k.ar, box: k.box })); } catch (e) { if (process.argv[2]) throw e; }
// With no testimonies file, data.js is left as it is and only the two pages made from popcorn/app/index.html are remade.
const DATA = !!process.argv[2];
const T = DATA ? JSON.parse(fs.readFileSync(process.argv[2], "utf8")).map(t => ({ text: t.text })) : [];  // no names: Ken, 7 Dec, "It's not necessary to give credit to anybody at this point"
// Ken, 7 Dec: testimonies are "things people have heard from the Holy Spirit ... they need to be in first person"
// (the Lord speaking: I, Me, you). These five speak ABOUT God instead, so they are held aside until Ken rewords or
// drops them. Matched on how each one starts.
const NOT_FIRST_PERSON = ["If I fear God, I will hear God", "Praying is not just talking to God", "The testimony of Jesus is the essence",
  "Life and breath belong to the Lord", "Jesus is coming. Are you ready"];
const held = T.filter(t => NOT_FIRST_PERSON.some(h => t.text.startsWith(h)));
if (DATA && held.length !== NOT_FIRST_PERSON.length) throw new Error("held-aside list no longer matches: " + held.length);
for (let i = T.length - 1; i >= 0; i--) if (held.includes(T[i])) T.splice(i, 1);
// Quote marks are stripped here because the page puts its own curly ones round every testimony (7 Dec).
T.forEach(t => { t.text = t.text.trim().replace(/^["\u201C](.*)["\u201D]$/s, "$1"); });
if (T.some(t => /i heard the holy spirit say/i.test(t.text))) throw new Error('Ken, 7 Dec: no "I heard the Holy Spirit say" in a testimony');
if (DATA) fs.writeFileSync(path.join(ROOT, "popcorn/app/data.js"),
  "/* made by tools/build_popcorn_app.js -- do not edit by hand */\nwindow.POPCORN = " + JSON.stringify({ verses: V, jokes: J, kernels: K, testimonies: T }) + ";\n");
// The button-only version (Ken, 7 Dec: "a version of this where there are no buttons, just the prophetic popcorn"):
// the same page without the chips, at /popcorn/heard/ (Scripture left of the bucket, Testimony right, 7 Dec). Made from popcorn/app/index.html so the two never drift.
let h = fs.readFileSync(path.join(ROOT, "popcorn/app/index.html"), "utf8");
const swaps = [['href="icon-180.png"', 'href="/popcorn/app/icon-180.png"'],
  ['href="icon-192.png"', 'href="/popcorn/app/icon-192.png"'], ['<script src="data.js">', '<script src="/popcorn/app/data.js">']];
for (const [a, b] of swaps) { if (h.split(a).length !== 2) throw new Error("heard swap: " + a); h = h.replace(a, b); }
fs.mkdirSync(path.join(ROOT, "popcorn/heard"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "popcorn/heard/index.html"), "<!-- made by tools/build_popcorn_app.js from popcorn/app/index.html -- do not edit by hand -->\n" + h);
fs.writeFileSync(path.join(ROOT, "popcorn/heard/manifest.webmanifest"), JSON.stringify({ name: "Prophetic Popcorn", short_name: "Popcorn",
  start_url: "/popcorn/heard/", scope: "/popcorn/heard/", display: "standalone", background_color: "#2a0d0d", theme_color: "#7a1a1a",
  icons: [{ src: "/popcorn/app/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/popcorn/app/icon-512.png", sizes: "512x512", type: "image/png" }] }, null, 2) + "\n");
console.log("held aside (not first person):", held.length);
console.log("verses", V.length, "jokes", J.length, "kernels", K.length, "testimonies", T.length);
// InspireRain (Ken, 9 Dec 2026: "with the same testimonies and scriptures") is made from the same page, so remake it too.
// the background pictures for Popcorn and InspireRain (Settings > Scene), one file both pages load
const { SCENES, LIST } = require("./rain_scenes.js");
fs.writeFileSync(path.join(ROOT, "popcorn/app/scenes.js"), "// made by tools/build_popcorn_app.js from tools/rain_scenes.js -- do not edit by hand\nwindow.SCENES = " +
  JSON.stringify(SCENES) + ";\nwindow.SCENE_LIST = " + JSON.stringify(LIST) + ";\n");
// the Word of the Prophets (all three apps): 167 places where God speaks in the first person, King James, from tools/prophecy_kjv.json
fs.writeFileSync(path.join(ROOT, "popcorn/app/prophecy.js"), "/* made by tools/build_popcorn_app.js from tools/prophecy_kjv.json -- do not edit by hand */\nwindow.POPCORN = window.POPCORN || {};\nwindow.POPCORN.prophecies = " +
  fs.readFileSync(path.join(__dirname, "prophecy_kjv.json"), "utf8").trim() + ";\n");
require("./build_rain_app.js");
require("./build_java_app.js");

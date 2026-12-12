// rain_scenes.js -- the pictures behind InspireRain's rain, one per "Scene" in its Settings.
//
// Ken, 9 Dec 2026: "the backgrounds too. Even though they're raindrops, could we have something like some sunshine in the
// background, maybe the clouds, you know, breaking through, so it's a spring rain, and like times are refreshing, and not like a
// thunderstorm look." Then: "maybe a couple of different scenes. We can change the scenes. Like a forest, or spring, maybe some
// rolling hills, like a country scene, with a tree, and just a few clouds with the sun breaking through." Earlier on the same
// call he liked a Psalm 1 scene: a tree planted by a stream.
//
// Each scene is drawn 1200 wide and 900 high. A phone shows the middle 400 or so of the width, a computer shows all of it, so
// what matters (the sun, the tree) sits between x 400 and 800. Plain SVG: nothing to download, sharp on any screen.
const W = 1200, H = 900;
const r = (n) => Math.round(n * 10) / 10;
// a soft cloud: overlapping circles, blurred a little
function cloud(x, y, s, fill, op) {
  const parts = [[-60, 8, 34], [-28, -14, 44], [12, -22, 52], [52, -6, 40], [80, 12, 28], [0, 16, 46], [-90, 20, 22]];
  return '<g filter="url(#soft)" opacity="' + op + '" fill="' + fill + '">' +
    parts.map(([dx, dy, rr]) => '<circle cx="' + r(x + dx * s) + '" cy="' + r(y + dy * s) + '" r="' + r(rr * s) + '"/>').join("") + "</g>";
}
// sunlight: a warm glow and a few long beams reaching down through the clouds
function sun(x, y, glow, beams) {
  let s = '<circle cx="' + x + '" cy="' + y + '" r="' + glow + '" fill="url(#glow)"/>';
  s += '<g class="beams" fill="#fff8dc">';
  (beams || []).forEach(([ang, wid, op]) => {
    const a = ang * Math.PI / 180, b = wid * Math.PI / 180, L = 1300;
    const x1 = x + Math.cos(a - b) * L, y1 = y + Math.sin(a - b) * L, x2 = x + Math.cos(a + b) * L, y2 = y + Math.sin(a + b) * L;
    s += '<path d="M' + x + " " + y + "L" + r(x1) + " " + r(y1) + "L" + r(x2) + " " + r(y2) + 'Z" opacity="' + op + '"/>';
  });
  return s + '</g><circle cx="' + x + '" cy="' + y + '" r="34" fill="#fffbe8"/>';
}
// a leafy tree: a trunk with two branches and a rounded crown in three greens (dark underneath, light where the sun is)
function tree(x, y, s, fruit) {
  const T = (dx, dy) => r(x + dx * s) + " " + r(y + dy * s);
  let g = '<path d="M' + T(-14, 0) + " C" + T(-10, -60) + " " + T(-12, -120) + " " + T(-6, -170) + " L" + T(6, -170) + " C" + T(12, -120) + " " +
    T(10, -60) + " " + T(16, 0) + 'Z" fill="#5a3d26"/>';
  g += '<path d="M' + T(-4, -120) + " Q" + T(-40, -150) + " " + T(-70, -165) + '" stroke="#5a3d26" stroke-width="' + r(9 * s) + '" fill="none" stroke-linecap="round"/>';
  g += '<path d="M' + T(4, -110) + " Q" + T(40, -140) + " " + T(66, -150) + '" stroke="#5a3d26" stroke-width="' + r(8 * s) + '" fill="none" stroke-linecap="round"/>';
  const crown = (col, list) => '<g fill="' + col + '">' + list.map(([dx, dy, rr]) => '<circle cx="' + r(x + dx * s) + '" cy="' + r(y + dy * s) + '" r="' + r(rr * s) + '"/>').join("") + "</g>";
  g += crown("#2f6b34", [[-80, -170, 52], [0, -205, 74], [82, -168, 54], [-40, -150, 50], [44, -148, 50], [-110, -195, 36], [112, -192, 36]]);
  g += crown("#3f8a3f", [[-62, -205, 50], [10, -245, 62], [76, -208, 48], [-20, -195, 52], [40, -190, 46]]);
  g += crown("#5fae4f", [[30, -262, 38], [78, -228, 30], [-30, -246, 34], [52, -212, 24]]);
  // Psalm 1:3 "that bringeth forth his fruit in his season"
  if (fruit) g += '<g fill="#e8643c">' + [[-70, -180], [-20, -215], [40, -230], [86, -190], [-96, -200], [10, -168], [60, -160], [-44, -238]]
    .map(([dx, dy]) => '<circle cx="' + r(x + dx * s) + '" cy="' + r(y + dy * s) + '" r="' + r(7 * s) + '"/>').join("") + "</g>";
  return g;
}
// a pine for the forest
function pine(x, y, h, col) {
  const w = h * 0.36;
  let d = "M" + r(x) + " " + r(y - h);
  for (let i = 1; i <= 4; i++) { const yy = y - h + (h * 0.92) * i / 4, ww = w * i / 4; d += " L" + r(x + ww) + " " + r(yy) + " L" + r(x + ww * 0.45) + " " + r(yy); }
  for (let i = 4; i >= 1; i--) { const yy = y - h + (h * 0.92) * i / 4, ww = w * i / 4; d += " L" + r(x - ww * 0.45) + " " + r(yy) + " L" + r(x - ww) + " " + r(yy); }
  return '<path d="' + d + 'Z" fill="' + col + '"/><rect x="' + r(x - h * 0.025) + '" y="' + r(y - h * 0.09) + '" width="' + r(h * 0.05) + '" height="' + r(h * 0.1) + '" fill="' + col + '"/>';
}
// a few small spring flowers in the grass
function flowers(seed, y0, y1, n, cols) {
  let s = "", z = seed;
  const rnd = () => { z = (z * 9301 + 49297) % 233280; return z / 233280; };
  for (let i = 0; i < n; i++) { const x = rnd() * W, y = y0 + rnd() * (y1 - y0); s += '<circle cx="' + r(x) + '" cy="' + r(y) + '" r="' + r(2.5 + rnd() * 3) + '" fill="' + cols[i % cols.length] + '"/>'; }
  return s;
}
function svg(defs, body) {
  return '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs>' +
    '<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter>' + defs + "</defs>" + body + "</svg>";
}
const grad = (id, stops, x2, y2) => '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (x2 || 0) + '" y2="' + (y2 == null ? 1 : y2) + '">' +
  stops.map(([o, c, op]) => '<stop offset="' + o + '" stop-color="' + c + '"' + (op != null ? ' stop-opacity="' + op + '"' : "") + "/>").join("") + "</linearGradient>";
const glow = (c) => '<radialGradient id="glow"><stop offset="0" stop-color="' + c + '" stop-opacity=".95"/><stop offset=".35" stop-color="' + c + '" stop-opacity=".45"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>';

const SCENES = {};
// Spring rain: grey-blue clouds opening up, the sun breaking through with long beams, a faint rainbow, fresh green fields
SCENES.spring = svg(grad("sky", [[0, "#7f9bb8"], [0.45, "#c3d8e8"], [0.75, "#f3ecd4"]]) + glow("#fff1c4") +
  grad("f1", [[0, "#9cc97e"], [1, "#6fa65a"]]) + grad("f2", [[0, "#7db866"], [1, "#4f8f44"]]),
  '<rect width="1200" height="900" fill="url(#sky)"/>' +
  // the rainbow, faint, behind the clouds
  '<g fill="none" opacity=".2" stroke-width="9">' + ["#e05656", "#f0a03c", "#f2dc54", "#62b85c", "#4f8fd8", "#7a62c8"].map((c, i) =>
    '<path d="M 140 700 A 330 330 0 0 1 800 700" stroke="' + c + '" transform="translate(' + (i * 9) + " " + (i * 9) + ") scale(" + r(1 - i * 0.015) + ')"/>').join("") + "</g>" +
  sun(720, 210, 420, [[100, 4, 0.22], [118, 3, 0.18], [135, 5, 0.15], [82, 3, 0.16], [150, 3, 0.12], [62, 4, 0.12]]) +
  cloud(300, 90, 2.4, "#8aa2ba", 0.95) + cloud(560, 60, 2.0, "#9bb1c6", 0.9) + cloud(1000, 100, 2.6, "#8ea6bd", 0.95) +
  cloud(860, 300, 1.2, "#fdfaf0", 0.85) + cloud(560, 290, 1.4, "#f4f1ea", 0.8) + cloud(170, 260, 1.6, "#c9d6e2", 0.85) +
  '<path d="M0 640 Q 300 580 620 630 T 1200 610 V 900 H 0 Z" fill="url(#f1)"/>' +
  '<path d="M0 730 Q 380 660 760 720 T 1200 700 V 900 H 0 Z" fill="url(#f2)"/>' +
  flowers(7, 740, 890, 70, ["#fff6c8", "#ffd1e0", "#ffffff", "#f7e27a"]));
// Rolling hills: a country scene, one big tree on a hill, a few clouds, the sun breaking through
SCENES.hills = svg(grad("sky", [[0, "#79b4e4"], [0.6, "#cfe7f6"], [1, "#f4f0dc"]]) + glow("#fff3c8") +
  grad("h1", [[0, "#a9cf96"], [1, "#8ebd7c"]]) + grad("h2", [[0, "#86c06a"], [1, "#5f9e4c"]]) + grad("h3", [[0, "#68ad4f"], [1, "#3f8636"]]),
  '<rect width="1200" height="900" fill="url(#sky)"/>' +
  sun(470, 190, 380, [[70, 4, 0.18], [95, 3, 0.15], [50, 3, 0.13], [115, 3, 0.11]]) +
  cloud(330, 210, 1.5, "#ffffff", 0.95) + cloud(860, 150, 1.8, "#ffffff", 0.9) + cloud(1100, 260, 1.1, "#f4f7fb", 0.85) + cloud(120, 120, 1.2, "#f4f7fb", 0.85) +
  '<path d="M0 560 Q 220 480 470 540 T 900 520 T 1200 540 V 900 H 0 Z" fill="url(#h1)"/>' +
  '<path d="M0 640 Q 300 560 640 590 T 1200 620 V 900 H 0 Z" fill="url(#h2)"/>' +
  tree(625, 600, 1.1, false) +
  '<path d="M0 760 Q 380 680 760 740 T 1200 730 V 900 H 0 Z" fill="url(#h3)"/>' +
  // a little wooden fence along the near hill
  '<g stroke="#8a6a48" stroke-width="5" stroke-linecap="round">' + [0, 1, 2, 3, 4, 5, 6].map(i => { const x = 120 + i * 60, y = 742 - i * 6;
    return '<line x1="' + x + '" y1="' + y + '" x2="' + x + '" y2="' + (y - 36) + '"/>'; }).join("") +
  '<line x1="120" y1="718" x2="480" y2="682"/><line x1="120" y1="732" x2="480" y2="696"/></g>' +
  flowers(3, 770, 890, 50, ["#ffffff", "#fff2a8", "#ffd6e6"]));
// Forest: tall pines in soft layers, light coming down through the trees
SCENES.forest = svg(grad("sky", [[0, "#cfe3d6"], [0.5, "#e6efdc"], [1, "#b9d3b2"]]) + glow("#fff6d6") + grad("fl", [[0, "#4f7f47"], [1, "#2f5a2f"]]),
  '<rect width="1200" height="900" fill="url(#sky)"/>' +
  sun(640, 140, 360, [[95, 3, 0.2], [108, 2, 0.16], [80, 2, 0.15], [120, 2, 0.12], [68, 2, 0.1]]) +
  [[60, "#a8c5a3"], [150, "#a2c09c"], [250, "#a8c5a3"], [930, "#a2c09c"], [1030, "#a8c5a3"], [1130, "#a2c09c"], [340, "#a8c5a3"], [860, "#a8c5a3"], [430, "#b3cdae"], [500, "#aac7a5"], [760, "#b3cdae"], [800, "#aac7a5"]]
    .map(([x, c], i) => pine(x, 640, 360 + (i % 3) * 40, c)).join("") +
  [[20, 420], [120, 470], [230, 440], [950, 450], [1060, 490], [1170, 430], [330, 400], [880, 410], [440, 380], [790, 360]].map(([x, h]) => pine(x, 720, h, "#6f9a68")).join("") +
  '<path d="M0 700 Q 600 660 1200 700 V 900 H 0 Z" fill="url(#fl)"/>' +
  [[-20, 560], [100, 620], [210, 520], [990, 540], [1100, 600], [1220, 560], [400, 500], [820, 480]].map(([x, h]) => pine(x, 900, h, "#2f5a35")).join("") +
  flowers(11, 760, 890, 30, ["#f4f0d0", "#d8ecc4"]));
// Tree by the stream: Psalm 1:3 "like a tree planted by the rivers of water, that bringeth forth his fruit in his season;
// his leaf also shall not wither"
SCENES.stream = svg(grad("sky", [[0, "#8fbde3"], [0.55, "#d6e9f4"], [1, "#f6eed6"]]) + glow("#fff2c6") +
  grad("m1", [[0, "#9ccc84"], [1, "#6fae5c"]]) + grad("m2", [[0, "#78b862"], [1, "#4d8f43"]]) + grad("wa", [[0, "#cfe8f7"], [1, "#5e9fd0"]]),
  '<rect width="1200" height="900" fill="url(#sky)"/>' +
  sun(560, 170, 400, [[85, 3, 0.18], [105, 4, 0.16], [125, 3, 0.12], [65, 3, 0.12]]) +
  cloud(260, 150, 1.5, "#ffffff", 0.9) + cloud(900, 120, 1.9, "#ffffff", 0.9) + cloud(1120, 240, 1.1, "#f4f7fb", 0.8) +
  '<path d="M0 560 Q 300 520 600 545 T 1200 535 V 900 H 0 Z" fill="url(#m1)"/>' +
  // the stream, from far away (narrow) to near (wide), with light on the water
  '<path d="M600 548 C 590 600, 520 620, 500 670 C 480 730, 380 760, 330 820 C 300 860, 260 880, 230 900 L 520 900 C 540 860, 600 820, 640 770 C 690 710, 640 660, 650 620 C 655 590, 625 565, 612 548 Z" fill="url(#wa)"/>' +
  '<g stroke="#ffffff" stroke-linecap="round" opacity=".55" fill="none"><path d="M560 690 q 20 -6 40 0" stroke-width="3"/><path d="M430 780 q 30 -8 60 0" stroke-width="3"/>' +
  '<path d="M600 620 q 10 -3 20 0" stroke-width="2"/><path d="M340 860 q 40 -8 80 0" stroke-width="4"/></g>' +
  tree(705, 690, 1.0, true) +
  '<path d="M640 900 C 690 820, 760 760, 1200 740 V 900 Z" fill="url(#m2)"/>' +
  '<path d="M0 900 V 760 C 120 760, 220 800, 260 900 Z" fill="url(#m2)"/>' +
  flowers(5, 790, 895, 40, ["#ffffff", "#fff2a8", "#ffd6e6"]));
// Movie curtains (Popcorn only): Ken, 9 Dec 2026, "some different wallpaper for the background options under settings for
// prophetic popcorn. Maybe some movie curtains". Red velvet drapes pulled back from a lit stage, a scalloped pelmet with gold
// fringe, a spotlight, and the backs of the seats in front. Dark, so the title stays light on it.
(function () {
  const drapeL = "M0 0 H 560 C 540 200, 470 380, 430 520 C 410 600, 450 720, 520 900 H 0 Z";
  const drapeR = "M1200 0 H 640 C 660 200, 730 380, 770 520 C 790 600, 750 720, 680 900 H 1200 Z";
  let scal = "M0 0 H1200 V110";
  for (let x = 1200; x > 0; x -= 100) scal += " Q " + (x - 50) + " 190 " + (x - 100) + " 110";
  scal += " Z";
  let fringe = "";
  for (let x = 0; x < 1200; x += 100) for (let i = 0; i < 10; i++) { const fx = x + 5 + i * 10, t = (fx - x) / 100, fy = 110 + 160 * t * (1 - t);
    fringe += '<line x1="' + fx + '" y1="' + r(fy - 2) + '" x2="' + fx + '" y2="' + r(fy + 16) + '"/>'; }
  let seats = "";
  for (let x = -40; x < 1240; x += 92) seats += '<rect x="' + x + '" y="806" width="82" height="130" rx="30" fill="#1a0507"/><rect x="' + (x + 8) + '" y="814" width="66" height="40" rx="20" fill="#3a0c12"/>';
  SCENES.curtains = svg(
    '<linearGradient id="vel" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="70" y2="0" spreadMethod="repeat"><stop offset="0" stop-color="#4a0610"/><stop offset=".45" stop-color="#b3172a"/><stop offset=".6" stop-color="#c92a3a"/><stop offset="1" stop-color="#4a0610"/></linearGradient>' +
    grad("shade", [[0, "#000", 0.35], [0.35, "#000", 0], [0.8, "#000", 0.1], [1, "#000", 0.55]]) +
    grad("stage", [[0, "#2b0a0d"], [1, "#0d0203"]]) + grad("floor", [[0, "#5a2a14"], [1, "#1c0a05"]]) +
    '<radialGradient id="spot" cx=".5" cy=".55" r=".5"><stop offset="0" stop-color="#ffe6b0" stop-opacity=".55"/><stop offset=".5" stop-color="#ffcf80" stop-opacity=".18"/><stop offset="1" stop-color="#ffcf80" stop-opacity="0"/></radialGradient>' +
    grad("gold", [[0, "#f3d27a"], [1, "#a8771f"]]),
    '<rect width="1200" height="900" fill="url(#stage)"/>' +
    '<ellipse cx="600" cy="470" rx="330" ry="380" fill="url(#spot)"/>' +
    '<path d="M520 0 L 680 0 L 860 760 L 340 760 Z" fill="#fff1cf" opacity=".07"/>' +
    '<path d="M0 740 H1200 V900 H0 Z" fill="url(#floor)"/><ellipse cx="600" cy="752" rx="300" ry="22" fill="#ffd89a" opacity=".22"/>' +
    '<path d="' + drapeL + '" fill="url(#vel)"/><path d="' + drapeL + '" fill="url(#shade)"/>' +
    '<path d="' + drapeR + '" fill="url(#vel)"/><path d="' + drapeR + '" fill="url(#shade)"/>' +
    // the gold tie-backs
    '<path d="M300 505 Q 380 540 452 520" stroke="url(#gold)" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="452" cy="520" r="15" fill="url(#gold)"/>' +
    '<path d="M900 505 Q 820 540 748 520" stroke="url(#gold)" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="748" cy="520" r="15" fill="url(#gold)"/>' +
    '<path d="' + scal + '" fill="url(#vel)"/><path d="' + scal + '" fill="#2a0306" opacity=".45"/>' +
    '<path d="' + scal.replace(/^M0 0 H1200 V110/, "M1200 110").replace(/ Z$/, "") + '" stroke="url(#gold)" stroke-width="6" fill="none"/>' +
    '<g stroke="#e0b04a" stroke-width="3" stroke-linecap="round">' + fringe + '</g><rect x="0" y="0" width="1200" height="14" fill="url(#gold)"/>' +
    seats);
})();
// Coffee shop (Jehovah Java only): Ken, 9 Dec 2026, "Let's do one called Jehovah Java." A warm cafe in the early morning:
// a brick wall, a big window with soft light, lamps glowing over a wooden counter, shelves of cups, a plant. Dark, so the
// title stays light on it.
(function () {
  let bricks = "";
  for (let y = 0; y < 640; y += 34) for (let x = (y / 34) % 2 ? -40 : 0; x < 1200; x += 80)
    bricks += '<rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="76" height="30" rx="3" fill="#5b3424" opacity="' + (0.55 + ((x * 7 + y * 3) % 10) / 40).toFixed(2) + '"/>';
  let shelf = "";
  [[150, 300], [150, 420], [960, 300], [960, 420]].forEach(([x, y]) => {
    shelf += '<rect x="' + (x - 110) + '" y="' + y + '" width="220" height="10" rx="3" fill="#3a2214"/>';
    for (let i = 0; i < 4; i++) { const cx = x - 80 + i * 54, col = ["#efe6d8", "#c96f4a", "#e9d9a8", "#6f8f8a"][(i + y / 60) % 4 | 0];
      shelf += '<path d="M' + (cx - 16) + " " + (y - 34) + " h32 v24 a8 8 0 0 1 -8 8 h-16 a8 8 0 0 1 -8 -8 Z" + '" fill="' + col + '"/><path d="M' + (cx + 16) + " " + (y - 28) + ' q10 0 10 9 t-10 9" stroke="' + col + '" stroke-width="4" fill="none"/>'; } });
  const lamp = (x) => '<line x1="' + x + '" y1="0" x2="' + x + '" y2="150" stroke="#1a0e08" stroke-width="3"/><path d="M' + (x - 40) + ' 190 Q ' + x + ' 120 ' + (x + 40) + ' 190 Z" fill="#2a170d"/>' +
    '<ellipse cx="' + x + '" cy="196" rx="70" ry="40" fill="url(#lampglow)"/><ellipse cx="' + x + '" cy="190" rx="16" ry="6" fill="#ffe2a8"/>';
  SCENES.cafe = svg(
    grad("wall", [[0, "#3b2216"], [1, "#24140c"]]) + grad("win", [[0, "#ffe9c4"], [0.6, "#f4c98d"], [1, "#d9955a"]]) + grad("wood", [[0, "#7a4a2a"], [1, "#3e2414"]]) +
    '<radialGradient id="lampglow"><stop offset="0" stop-color="#ffd98f" stop-opacity=".75"/><stop offset="1" stop-color="#ffd98f" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="winglow" cx=".5" cy=".45" r=".55"><stop offset="0" stop-color="#ffe3b0" stop-opacity=".45"/><stop offset="1" stop-color="#ffe3b0" stop-opacity="0"/></radialGradient>',
    '<rect width="1200" height="900" fill="url(#wall)"/>' + bricks +
    '<rect width="1200" height="900" fill="#1e120b" opacity=".35"/>' +
    // the window, morning light through it
    '<ellipse cx="600" cy="330" rx="420" ry="360" fill="url(#winglow)"/>' +
    '<rect x="410" y="150" width="380" height="380" rx="10" fill="#2a170d"/><rect x="424" y="164" width="352" height="352" rx="6" fill="url(#win)"/>' +
    '<path d="M424 430 Q 520 380 600 410 T 776 400 V 516 H 424 Z" fill="#c98a52" opacity=".5"/>' +
    '<circle cx="680" cy="250" r="40" fill="#fff6dc" opacity=".9"/>' +
    '<rect x="596" y="164" width="8" height="352" fill="#2a170d"/><rect x="424" y="336" width="352" height="8" fill="#2a170d"/>' +
    shelf + lamp(330) + lamp(870) +
    // a plant on the left of the window
    '<path d="M360 560 h50 l-8 60 h-34 Z" fill="#a0583a"/>' + [[-30, -60], [-10, -90], [15, -80], [35, -55], [0, -50]].map(([dx, dy]) =>
      '<ellipse cx="' + (385 + dx) + '" cy="' + (560 + dy / 1.4) + '" rx="12" ry="30" fill="#4f7d45" transform="rotate(' + (dx * 1.2) + " " + (385 + dx) + " " + (560 + dy / 1.4) + ')"/>').join("") +
    // the counter
    '<rect x="0" y="620" width="1200" height="30" fill="#8a5632"/><rect x="0" y="650" width="1200" height="250" fill="url(#wood)"/>' +
    '<g stroke="#2a170d" stroke-width="2" opacity=".5">' + [0, 1, 2, 3, 4, 5, 6, 7].map(i => '<line x1="' + (i * 160 + 40) + '" y1="650" x2="' + (i * 160 + 40) + '" y2="900"/>').join("") + "</g>" +
    '<ellipse cx="330" cy="628" rx="120" ry="10" fill="#ffd98f" opacity=".18"/><ellipse cx="870" cy="628" rx="120" ry="10" fill="#ffd98f" opacity=".18"/>');
})();
// Night: no picture, the dark blue the app had first
SCENES.night = "";

const LIST = [["spring", "Spring rain", "sun breaking through"], ["hills", "Rolling hills", "a tree in the country"],
  ["forest", "Forest", "tall trees, soft light"], ["stream", "Tree by the stream", "Psalm 1"], ["night", "Night", "dark blue"]];
module.exports = { SCENES, LIST };

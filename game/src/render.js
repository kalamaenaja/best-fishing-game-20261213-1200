// CHAINFIN renderer — bright daylight, full-frame scenes, count footer on every screen.
import { SPECIES, PATTERNS, DEPTHS, ZONES, BAITS, PREDATORS, COUNTERS, COUNTS, FOOTER, MECHANIC } from './data.js';
import { chainMult, chainValue, snapRisk, forecast, UPGRADES, rng } from './engine.js';

export const W = 1280, H = 800;
const INK = '#12303f', PAPER = '#fff8e7';
export const buttons = []; // {x,y,w,h,action,arg,label}

function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function text(c, s, x, y, size, color = INK, align = 'left', weight = 800) {
  c.fillStyle = color; c.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
function wrap(c, s, x, y, maxW, size, color = INK, align = 'left', weight = 700, lh = 1.18) {
  c.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  const words = s.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (c.measureText(line + ' ' + w).width > maxW && line) { text(c, line, x, yy, size, color, align, weight); line = w; yy += size * lh; }
    else line = line ? line + ' ' + w : w;
  }
  if (line) text(c, line, x, yy, size, color, align, weight);
  return yy;
}

export function drawFish(c, x, y, len, hue, pattern, flip = 1, alpha = 1, teeth = false) {
  c.save(); c.translate(x, y); c.scale(flip, 1); c.globalAlpha = alpha;
  const hgt = len * 0.42;
  // tail
  c.fillStyle = `hsl(${hue} 85% 42%)`;
  c.beginPath(); c.moveTo(-len * 0.42, 0); c.lineTo(-len * 0.72, -hgt * 0.85); c.lineTo(-len * 0.66, 0); c.lineTo(-len * 0.72, hgt * 0.85); c.closePath(); c.fill();
  // body
  const grad = c.createLinearGradient(0, -hgt, 0, hgt);
  grad.addColorStop(0, `hsl(${hue} 90% 68%)`); grad.addColorStop(0.55, `hsl(${hue} 85% 52%)`); grad.addColorStop(1, `hsl(${hue} 80% 38%)`);
  c.fillStyle = grad;
  c.beginPath(); c.moveTo(-len * 0.5, 0);
  c.quadraticCurveTo(-len * 0.1, -hgt, len * 0.32, -hgt * 0.55);
  c.quadraticCurveTo(len * 0.55, -hgt * 0.15, len * 0.55, 0);
  c.quadraticCurveTo(len * 0.55, hgt * 0.15, len * 0.32, hgt * 0.55);
  c.quadraticCurveTo(-len * 0.1, hgt, -len * 0.5, 0); c.fill();
  c.strokeStyle = `hsl(${hue} 70% 28%)`; c.lineWidth = Math.max(1.5, len * 0.02); c.stroke();
  // pattern marks, clipped to body-ish ellipse
  c.save(); c.beginPath(); c.ellipse(0, 0, len * 0.52, hgt * 0.92, 0, 0, 7); c.clip();
  const mark = PATTERNS[pattern]?.mark;
  if (mark === 'stripes' || mark === 'bands') {
    c.fillStyle = mark === 'bands' ? 'rgba(20,40,60,.55)' : 'rgba(255,255,255,.65)';
    for (let i = 0; i < 5; i++) c.fillRect(-len * 0.38 + i * len * 0.17, -hgt, len * (mark === 'bands' ? 0.09 : 0.05), hgt * 2);
  } else if (mark === 'spots') {
    c.fillStyle = 'rgba(255,255,255,.8)';
    const r = rng(hue * 13 + pattern);
    for (let i = 0; i < 14; i++) { c.beginPath(); c.arc((r() - 0.5) * len * 0.85, (r() - 0.5) * hgt * 1.4, len * 0.035, 0, 7); c.fill(); }
  } else if (mark === 'gild') {
    c.fillStyle = 'rgba(255,205,40,.75)'; c.fillRect(-len * 0.55, -hgt * 0.35, len * 1.1, hgt * 0.7);
  } else if (mark === 'rainbow') {
    for (let i = 0; i < 6; i++) { c.fillStyle = `hsla(${i * 55} 95% 60% / .55)`; c.fillRect(-len * 0.55, -hgt + i * hgt * 0.34, len * 1.1, hgt * 0.34); }
  }
  c.restore();
  // dorsal + pectoral fins
  c.fillStyle = `hsla(${hue} 85% 45% / .85)`;
  c.beginPath(); c.moveTo(-len * 0.15, -hgt * 0.72); c.lineTo(len * 0.08, -hgt * 1.25); c.lineTo(len * 0.22, -hgt * 0.6); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(len * 0.05, hgt * 0.3); c.lineTo(-len * 0.12, hgt * 0.95); c.lineTo(len * 0.2, hgt * 0.55); c.closePath(); c.fill();
  // gill + eye + mouth
  c.strokeStyle = 'rgba(18,48,63,.5)'; c.lineWidth = Math.max(1.5, len * 0.018);
  c.beginPath(); c.arc(len * 0.3, 0, hgt * 0.62, -1.1, 1.1); c.stroke();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(len * 0.4, -hgt * 0.22, len * 0.055, 0, 7); c.fill();
  c.fillStyle = INK; c.beginPath(); c.arc(len * 0.42, -hgt * 0.22, len * 0.03, 0, 7); c.fill();
  if (teeth) {
    c.fillStyle = '#fff';
    for (let i = 0; i < 6; i++) { const tx = len * (0.34 + i * 0.035); c.beginPath(); c.moveTo(tx, hgt * 0.18); c.lineTo(tx + len * 0.018, hgt * 0.42); c.lineTo(tx + len * 0.036, hgt * 0.18); c.fill(); }
    c.strokeStyle = '#8c1d18'; c.lineWidth = Math.max(2, len * 0.025);
    c.beginPath(); c.moveTo(len * 0.3, hgt * 0.18); c.quadraticCurveTo(len * 0.48, hgt * 0.34, len * 0.56, hgt * 0.05); c.stroke();
  }
  c.restore();
}

function backdrop(c, g, t) {
  const zone = ZONES[g.zone];
  const sky = c.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, '#7fd4ff'); sky.addColorStop(1, '#dff7ff');
  c.fillStyle = sky; c.fillRect(0, 0, W, 300);
  // sun + clouds
  c.fillStyle = '#ffd83d'; c.beginPath(); c.arc(1150, 92, 46, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,216,61,.35)'; c.beginPath(); c.arc(1150, 92, 66, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,.95)';
  const r = rng(g.ambientSeed);
  for (let i = 0; i < 7; i++) {
    const cx = r() * W, cy = 40 + r() * 110, s = 26 + r() * 34;
    for (const [dx, dy, rad] of [[0, 0, s], [s, 6, s * 0.75], [-s, 8, s * 0.7]]) { c.beginPath(); c.arc(cx + dx, cy + dy, rad * 0.55, 0, 7); c.fill(); }
  }
  // islands + palms
  for (const [ix, iw] of [[60, 300], [880, 340], [520, 200]]) {
    c.fillStyle = '#3fae6a'; c.beginPath(); c.ellipse(ix + iw / 2, 292, iw / 2, 42, 0, Math.PI, 7); c.fill();
    c.fillStyle = '#ffe3a3'; c.beginPath(); c.ellipse(ix + iw / 2, 298, iw / 2, 20, 0, 0, Math.PI); c.fill();
    for (let p = 0; p < 3; p++) {
      const px = ix + 50 + p * (iw / 3), py = 268;
      c.strokeStyle = '#8a5a33'; c.lineWidth = 7; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + 12, py - 44, px + 26, py - 66); c.stroke();
      c.strokeStyle = '#1f9d55'; c.lineWidth = 6;
      for (let f = 0; f < 5; f++) { const a = -0.4 - f * 0.55; c.beginPath(); c.moveTo(px + 26, py - 66); c.quadraticCurveTo(px + 26 + Math.cos(a) * 44, py - 66 + Math.sin(a) * 30 - 12, px + 26 + Math.cos(a) * 66, py - 66 + Math.sin(a) * 44 + 14); c.stroke(); }
    }
  }
  // water
  const wat = c.createLinearGradient(0, 292, 0, 800);
  wat.addColorStop(0, `hsl(${zone.hue} 85% 62%)`); wat.addColorStop(0.5, `hsl(${zone.hue} 80% 46%)`); wat.addColorStop(1, `hsl(${zone.hue + 18} 75% 30%)`);
  c.fillStyle = wat; c.fillRect(0, 292, W, 508);
  // light rays
  c.fillStyle = 'rgba(255,255,220,.13)';
  for (let i = 0; i < 6; i++) { const x = 120 + i * 200 + Math.sin(t / 900 + i) * 18; c.beginPath(); c.moveTo(x, 292); c.lineTo(x + 70, 292); c.lineTo(x + 190, 800); c.lineTo(x + 60, 800); c.fill(); }
  // surface sparkle
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3;
  for (let i = 0; i < 26; i++) { const x = (r() * W + t / 22) % W, y = 298 + r() * 22; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 26 + r() * 30, y); c.stroke(); }
  // seabed, coral, kelp
  c.fillStyle = '#f2d492'; c.beginPath(); c.moveTo(0, 800); c.lineTo(0, 756);
  for (let x = 0; x <= W; x += 80) c.quadraticCurveTo(x + 40, 738 + Math.sin(x / 90) * 12, x + 80, 756);
  c.lineTo(W, 800); c.fill();
  const r2 = rng(g.ambientSeed + 5);
  for (let i = 0; i < 22; i++) {
    const x = r2() * W, h = 34 + r2() * 70;
    c.strokeStyle = `hsl(${140 + r2() * 40} 70% ${32 + r2() * 18}%)`; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, 772); c.quadraticCurveTo(x + Math.sin(t / 700 + i) * 14, 772 - h / 2, x + Math.sin(t / 600 + i * 2) * 20, 772 - h); c.stroke();
  }
  for (let i = 0; i < 16; i++) {
    const x = r2() * W, y = 752 + r2() * 26, hue = [350, 20, 300, 45][i % 4];
    c.strokeStyle = `hsl(${hue} 85% 60%)`; c.lineWidth = 8; c.lineCap = 'round';
    for (let b = -1; b <= 1; b++) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + b * 20, y - 26 - Math.abs(b) * -6); c.stroke(); }
    c.fillStyle = `hsl(${hue} 90% 72%)`; c.beginPath(); c.arc(x, y - 30, 8, 0, 7); c.fill();
  }
  // ambient fish school
  const r3 = rng(g.ambientSeed + 9);
  for (let i = 0; i < 26; i++) {
    const sp = SPECIES[Math.floor(r3() * SPECIES.length)];
    const fx = ((r3() * 1500 + t / (26 + r3() * 30)) % 1450) - 80;
    const fy = 350 + r3() * 330;
    drawFish(c, fx, fy + Math.sin(t / 500 + i) * 6, 34 + sp.len * 34, sp.hue, Math.floor(r3() * 6), 1, 0.5);
  }
  // bubbles
  c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 2;
  for (let i = 0; i < 30; i++) {
    const bx = r3() * W, by = 760 - ((r3() * 460 + t / 14) % 460);
    c.beginPath(); c.arc(bx, by, 3 + r3() * 6, 0, 7); c.stroke();
  }
}

function banner(c, g) {
  c.fillStyle = 'rgba(10,54,74,.94)'; c.fillRect(0, 0, W, 66);
  text(c, 'CHAINFIN', 18, 24, 30, '#ffd83d');
  text(c, MECHANIC, 18, 50, 16.5, '#eaf7ff', 'left', 700);
  const zone = ZONES[g.zone];
  const stats = [
    [`ZONE ${g.zone + 1}/12`, zone.name], ['QUOTA', `${Math.min(g.zoneFish, zone.quota)}/${zone.quota} fish`],
    ['CASTS', `${g.casts}`], ['SCORE', `${g.score.toLocaleString()}`],
    ['SHELLS', `${g.shells}`], ['LINE', `${Math.max(0, g.line)}%`], ['CODEX', `${g.codex.size}/${COUNTS.variants}`],
  ];
  let x = 618;
  for (const [k, v] of stats) {
    text(c, k, x, 18, 11, '#9fd8f2', 'left', 800);
    text(c, v, x, 42, 15, '#fff', 'left', 900);
    x += k.startsWith('ZONE') ? 118 : 76;
  }
  // footer count strip — every screen
  c.fillStyle = '#0a364a'; c.fillRect(0, 768, W, 32);
  text(c, FOOTER, W / 2, 784, 17, '#ffd83d', 'center', 900);
}

function boat(c, t) {
  const bob = Math.sin(t / 650) * 4;
  c.save(); c.translate(150, 286 + bob);
  c.fillStyle = '#e4572e'; c.beginPath(); c.moveTo(-105, 0); c.lineTo(105, 0); c.lineTo(72, 34); c.lineTo(-72, 34); c.closePath(); c.fill();
  c.fillStyle = '#fff3d6'; c.fillRect(-105, -8, 210, 10);
  text(c, 'CHAINFIN', 0, 17, 17, '#fff', 'center', 900);
  // angler
  c.fillStyle = '#f2b880'; c.beginPath(); c.arc(28, -52, 15, 0, 7); c.fill();
  c.fillStyle = '#ffd83d'; c.beginPath(); c.ellipse(28, -64, 24, 8, 0, Math.PI, 7); c.fill(); c.fillRect(4, -66, 48, 5);
  c.fillStyle = '#1b7f9e'; rr(c, 12, -40, 34, 38, 9); c.fill();
  c.strokeStyle = '#f2b880'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.moveTo(38, -30); c.lineTo(78, -44); c.stroke();
  // rod
  c.strokeStyle = '#5b3a1e'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(66, -38); c.quadraticCurveTo(150, -110, 235, -96); c.stroke();
  c.restore();
  return { x: 150 + 235, y: 286 + bob - 96 };
}

function card(c, x, y, w, h, fill = PAPER) {
  c.fillStyle = 'rgba(8,40,56,.35)'; rr(c, x + 4, y + 5, w, h, 14); c.fill();
  c.fillStyle = fill; rr(c, x, y, w, h, 14); c.fill();
  c.strokeStyle = 'rgba(18,48,63,.35)'; c.lineWidth = 2; rr(c, x, y, w, h, 14); c.stroke();
}
function button(c, x, y, w, h, title, lines, action, arg, accent = '#1b9e57', hot = false) {
  buttons.push({ x, y, w, h, action, arg });
  card(c, x, y, w, h, hot ? '#fff3bf' : PAPER);
  if (!lines.length) { c.fillStyle = accent; rr(c, x, y, w, h, 14); c.fill(); text(c, title, x + w / 2, y + h / 2, 17, '#fff', 'center', 900); return; }
  c.fillStyle = accent; rr(c, x, y, w, 34, 14); c.fill(); c.fillRect(x, y + 20, w, 14);
  text(c, title, x + w / 2, y + 17, 17, '#fff', 'center', 900);
  lines.forEach((ln, i) => text(c, ln, x + w / 2, y + 52 + i * 19, 14.5, INK, 'center', i === 0 ? 800 : 700));
}

function drawPlay(c, g, t) {
  backdrop(c, g, t);
  const tip = boat(c, t);
  const zone = ZONES[g.zone];
  // zone label in scene
  c.fillStyle = 'rgba(255,248,231,.92)'; rr(c, 18, 78, 300, 54, 12); c.fill();
  text(c, `ZONE ${g.zone + 1} · ${zone.name.toUpperCase()}`, 32, 96, 18, INK);
  text(c, `${DEPTHS[zone.depth].name} water · quota ${zone.quota} fish · ${g.zoneFish} banked`, 32, 118, 14, '#38606f', 'left', 700);
  // nav buttons
  button(c, 1036, 78, 112, 52, 'ATLAS [A]', [], 'screen', 'atlas', '#38606f');
  button(c, 1158, 78, 112, 52, 'CODEX [C]', [], 'screen', 'codex', '#38606f');

  if (g.phase === 'hooked' && g.chain.length) {
    const hookX = 560, hookY = 430 + Math.sin(t / 480) * 8;
    // line from rod tip to hook, sagging
    c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(tip.x, tip.y); c.quadraticCurveTo(470, 300, hookX, hookY - 30); c.stroke();
    c.strokeStyle = '#12303f'; c.lineWidth = 3;
    c.beginPath(); c.arc(hookX, hookY - 22, 10, 0.4, 4.6); c.stroke();
    // chain fish linked behind the hook, newest nearest
    g.chain.forEach((f, i) => {
      const fx = hookX - i * 108, fy = hookY + i * 30 + Math.sin(t / 420 + i * 1.4) * 7;
      if (i > 0) { c.strokeStyle = 'rgba(255,216,61,.9)'; c.lineWidth = 3; c.setLineDash([7, 6]); c.beginPath(); c.moveTo(fx + 62, fy - 8); c.lineTo(fx + 118 - 62, fy - 34 + 8); c.stroke(); c.setLineDash([]); }
      drawFish(c, fx, fy, 92 * f.species.len + 38, f.species.hue, f.pattern, 1);
      const ly = fy + 40 + (i % 2) * 30;
      c.fillStyle = 'rgba(10,54,74,.92)'; rr(c, fx - 70, ly, 140, 38, 9); c.fill();
      text(c, f.name, fx, ly + 13, 12.5, '#fff', 'center', 900);
      text(c, `${DEPTHS[f.depth].name} · ${f.value} pts`, fx, ly + 29, 12, '#ffd83d', 'center', 800);
    });
    c.font = '900 26px "Trebuchet MS", Verdana, sans-serif'; c.textAlign = 'center';
    c.strokeStyle = 'rgba(10,54,74,.8)'; c.lineWidth = 6; c.strokeText(`CHAIN ×${chainMult(g).toFixed(1)} = ${chainValue(g).toLocaleString()} pts`, hookX - 40, hookY - 92);
    text(c, `CHAIN ×${chainMult(g).toFixed(1)} = ${chainValue(g).toLocaleString()} pts`, hookX - 40, hookY - 92, 26, '#fff', 'center', 900);
    // predator, right side, closing in
    const p = g.predator;
    if (p) {
      const px = p.fled ? 1180 : 880 + p.dist * 92, py = 400 + Math.sin(t / 520) * 10;
      if (!p.fled) {
        // aim line to the hooked fish
        c.strokeStyle = 'rgba(228,30,30,.85)'; c.lineWidth = 3; c.setLineDash([10, 8]);
        c.beginPath(); c.moveTo(px - 120, py - 6); c.lineTo(hookX + 56, hookY); c.stroke(); c.setLineDash([]);
        c.fillStyle = '#e41e1e'; c.beginPath(); c.arc(hookX + 56, hookY, 9, 0, 7); c.fill();
        c.font = '900 16px "Trebuchet MS", Verdana, sans-serif'; c.textAlign = 'center';
        c.strokeStyle = 'rgba(140,20,20,.85)'; c.lineWidth = 5; c.strokeText('TARGET: YOUR CATCH', (px + hookX) / 2, py - 66);
        text(c, 'TARGET: YOUR CATCH', (px + hookX) / 2, py - 66, 16, '#fff', 'center', 900);
      }
      drawFish(c, px, py, 250, p.hue, 0, -1, p.fled ? 0.45 : 1, true);
      // predator intent card
      card(c, 936, 150, 326, 150, p.fled ? '#e6f4ea' : '#fff1f0');
      text(c, p.fled ? `${p.name} — FLED` : `⚠ ${p.name.toUpperCase()}`, 952, 172, 18, p.fled ? '#1b7f4d' : '#b42318');
      if (!p.fled) {
        text(c, `NEXT: closes to ${p.dist - 1} turn${p.dist - 1 === 1 ? '' : 's'} out`, 952, 198, 15.5, INK, 'left', 800);
        text(c, `THEN: strikes, eats ${p.appetite} fish off your hook`, 952, 220, 15.5, INK, 'left', 800);
        wrap(c, `COUNTER: ${COUNTERS[p.counter].text} (${COUNTERS[p.counter].cost} shells).`, 952, 246, 296, 14.5, '#1b7f4d', 'left', 900);
        // distance pips
        for (let i = 0; i < 3; i++) { c.fillStyle = i < p.dist ? '#e41e1e' : '#d8c9c9'; c.beginPath(); c.arc(968 + i * 30, 282, 10, 0, 7); c.fill(); }
        text(c, `${p.dist} TURN${p.dist === 1 ? '' : 'S'} AWAY`, 1066, 282, 14, '#b42318', 'left', 900);
      } else {
        wrap(c, 'Your counter worked. Hold to grow the chain, or reel the whole string in rich.', 952, 204, 296, 15, INK, 'left', 700);
      }
    }
    if (g.lastEvent && !g.lastEvent.startsWith('CHAIN')) {
      c.font = '900 34px "Trebuchet MS", Verdana, sans-serif'; c.textAlign = 'center';
      c.strokeStyle = 'rgba(10,54,74,.8)'; c.lineWidth = 7; c.strokeText(g.lastEvent, 640, 168);
      text(c, g.lastEvent, 640, 168, 34, '#ffd83d', 'center', 900);
    }
  } else if (g.phase === 'bait') {
    // waiting fish silhouettes + cast prompt
    text(c, 'CHOOSE YOUR BAIT — every cast draws a hunter', 640, 210, 30, '#fff', 'center', 900);
    c.strokeStyle = 'rgba(10,54,74,.7)'; c.lineWidth = 6; c.strokeText('CHOOSE YOUR BAIT — every cast draws a hunter', 640, 210);
    const r = rng(g.ambientSeed + g.casts * 31);
    for (let i = 0; i < 8; i++) {
      const sp = SPECIES[Math.floor(r() * SPECIES.length)];
      drawFish(c, 240 + r() * 800, 380 + r() * 220, 90 + sp.len * 70, sp.hue, Math.floor(r() * 6), r() < 0.5 ? 1 : -1, 0.92);
    }
  }

  // forecast / log strip
  c.fillStyle = 'rgba(10,54,74,.96)'; c.fillRect(0, 606, W, 62);
  const fc = g.phase === 'hooked' ? forecast(g) : g.log;
  wrap(c, fc, 22, 624, 1236, 16.5, '#fff8e7', 'left', 800, 1.22);

  // action row
  if (g.phase === 'bait') {
    g.offers.forEach((b, i) => {
      button(c, 24 + i * 318, 678, 300, 82, `${i + 1} · ${b.name.toUpperCase()} — ${b.cost} shells`,
        [`attraction +${b.attract} (rarer fish)`, `steady +${b.steady} (less snap)`], 'cast', i, '#1b7f9e', g.shells >= b.cost);
    });
    button(c, 980, 678, 276, 82, 'HOW IT WORKS', ['predators hunt your catch', 'reel now or hold the chain'], 'screen', 'atlas', '#38606f');
  } else if (g.phase === 'hooked') {
    const p = g.predator, risk = snapRisk(g);
    button(c, 24, 678, 272, 82, 'REEL NOW [R]', [`bank ${g.chain.length} fish = ${chainValue(g).toLocaleString()} pts`, 'predator loses its target'], 'reel', 0, '#1b9e57', true);
    button(c, 308, 678, 272, 82, 'HOLD [H]', [`chain ${g.chain.length + 1} · ×${(chainMult(g) + 0.6).toFixed(1)}`, `${risk}% snap · predator closes`], 'hold', 0, '#e4572e', risk < 30);
    const keys = Object.keys(COUNTERS);
    keys.forEach((k, i) => {
      const isCounter = p && !p.fled && p.counter === k;
      button(c, 592 + i * 170, 678, 160, 82, `${COUNTERS[k].tool} · ${Math.max(0, COUNTERS[k].cost - g.upgrades.tools)}`,
        isCounter ? ['★ COUNTERS IT', COUNTERS[k].verb] : [COUNTERS[k].verb, ''], 'tool', k, isCounter ? '#b42318' : '#7a8b94', isCounter);
    });
  } else if (g.phase === 'upgrade') {
    text(c, 'ZONE CLEARED — pick one upgrade (or sail on)', 640, 640, 22, '#fff', 'center', 900);
    UPGRADES.forEach((u, i) => {
      button(c, 24 + i * 318, 678, 300, 82, `${u.name.toUpperCase()} — ${u.cost} shells`, [u.text, `owned ×${g.upgrades[u.key]}`], 'upgrade', i, '#7b4fa6', g.shells >= u.cost);
    });
    button(c, 980, 678, 276, 82, 'SAIL ON [S]', ['save shells for baits', '+20% line repaired'], 'upgrade', -1, '#38606f');
  }
}

function drawAtlas(c, g, t) {
  const sky = c.createLinearGradient(0, 0, 0, 800);
  sky.addColorStop(0, '#bfeaff'); sky.addColorStop(1, '#e8fbff');
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  text(c, 'EXPEDITION ATLAS — 12 ZONES, ONE HOOK, EVERY PREDATOR HUNTING IT', 640, 96, 27, INK, 'center', 900);
  // giant scale numbers
  const big = [[`${COUNTS.variants}`, 'FISH VARIANTS'], [`${COUNTS.zones}`, 'ZONES'], [`${COUNTS.baits}`, 'BAITS'], [`${COUNTS.predators}`, 'PREDATORS'], [`${COUNTS.species}×${COUNTS.patterns}×${COUNTS.depths}`, 'SPECIES × PATTERNS × DEPTHS']];
  big.forEach(([n, label], i) => {
    const x = 30 + i * 248;
    card(c, x, 122, 232, 104, i % 2 ? '#fff3bf' : PAPER);
    text(c, n, x + 116, 162, n.length > 5 ? 40 : 56, '#0a6e8c', 'center', 900);
    text(c, label, x + 116, 204, 14, INK, 'center', 900);
  });
  // zone map: 4x3 winding cards
  ZONES.forEach((z, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 30 + col * 308, y = 244 + row * 158, w = 292, h = 142;
    const done = i < g.zone, here = i === g.zone;
    card(c, x, y, w, h, here ? '#fff3bf' : done ? '#dff3e4' : PAPER);
    c.fillStyle = `hsl(${z.hue} 80% 55%)`; rr(c, x, y, w, 40, 14); c.fill(); c.fillRect(x, y + 24, w, 16);
    text(c, `${i + 1}. ${z.name.toUpperCase()}`, x + 14, y + 20, 17, '#fff');
    text(c, here ? 'YOU ARE HERE' : done ? 'CLEARED ✓' : 'AHEAD', x + w - 14, y + 20, 13, '#fff', 'right', 900);
    const sp = SPECIES[(i * 2 + 3) % SPECIES.length];
    drawFish(c, x + 68, y + 86, 86, sp.hue, i % 6, 1);
    const pred = PREDATORS[Math.min(PREDATORS.length - 1, z.depth * 6 + i)];
    drawFish(c, x + 224, y + 86, 96, pred.hue, 0, -1, 0.95, true);
    text(c, `${DEPTHS[z.depth].name} · quota ${z.quota}`, x + 14, y + 128, 13.5, INK, 'left', 800);
    text(c, `hunter: ${pred.species}`, x + w - 14, y + 128, 13, '#b42318', 'right', 800);
  });
  button(c, 1050, 712, 206, 48, 'BACK [Esc]', [], 'screen', 'play', '#38606f');
  text(c, 'Every zone: hook a fish, a predator marks it, you decide — reel now or hold for the chain.', 30, 736, 16, INK, 'left', 800);
}

function drawCodex(c, g, t) {
  const sky = c.createLinearGradient(0, 0, 0, 800);
  sky.addColorStop(0, '#fff6dd'); sky.addColorStop(1, '#e2f6ff');
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  text(c, `CODEX — ${COUNTS.variants} VARIANTS = ${COUNTS.species} SPECIES × ${COUNTS.patterns} PATTERNS × ${COUNTS.depths} DEPTHS`, 640, 96, 26, INK, 'center', 900);
  text(c, `discovered ${g.codex.size} of ${COUNTS.variants} · patterns: ${PATTERNS.map(p => p.name).join(' · ')} · depths: ${DEPTHS.map(d => d.name).join(' · ')}`, 640, 126, 15, '#38606f', 'center', 800);
  // 24 species cards, 6x4
  SPECIES.forEach((sp, i) => {
    const col = i % 6, row = Math.floor(i / 6);
    const x = 24 + col * 207, y = 146 + row * 138, w = 193, h = 126;
    const found = [...g.codex].filter(v => Math.floor(v / 24) === sp.id).length;
    card(c, x, y, w, h, found ? PAPER : '#eef3f5');
    drawFish(c, x + w / 2, y + 42, 52 + sp.len * 52, sp.hue, i % 6, 1, found ? 1 : 0.35);
    text(c, sp.name, x + w / 2, y + 88, 14.5, INK, 'center', 900);
    text(c, `${DEPTHS[sp.depth].name} · base ${sp.value} · ${found}/24 forms`, x + w / 2, y + 108, 12, found ? '#1b7f4d' : '#7a8b94', 'center', 800);
    // form pips
    for (let p = 0; p < 6; p++) { c.fillStyle = p < Math.ceil(found / 4) ? '#ffd83d' : '#d5dee2'; c.beginPath(); c.arc(x + 34 + p * 22, y + 18, 6, 0, 7); c.fill(); }
  });
  // predator + bait strips
  card(c, 24, 706, 800, 54, '#fff1f0');
  text(c, `${COUNTS.predators} PREDATORS — each prints its counter: ${Object.values(COUNTERS).map(x => x.tool).join(' · ')}`, 40, 733, 15, '#b42318', 'left', 900);
  button(c, 1050, 706, 206, 54, 'BACK [Esc]', [], 'screen', 'play', '#38606f');
}

function drawEnd(c, g, t) {
  backdrop(c, g, t);
  c.fillStyle = '#fff8e7'; rr(c, 60, 84, 1160, 656, 20); c.fill();
  c.strokeStyle = 'rgba(18,48,63,.4)'; c.lineWidth = 3; rr(c, 60, 84, 1160, 656, 20); c.stroke();
  text(c, g.won ? 'EXPEDITION COMPLETE — ALL 12 ZONES CLEARED' : 'EXPEDITION OVER — THE PREDATORS KEEP THE REST', 640, 122, 29, INK, 'center', 900);
  // grade medallion + score
  c.fillStyle = '#ffd83d'; c.beginPath(); c.arc(196, 232, 74, 0, 7); c.fill();
  c.strokeStyle = '#c9930a'; c.lineWidth = 6; c.beginPath(); c.arc(196, 232, 74, 0, 7); c.stroke();
  text(c, 'GRADE', 196, 196, 17, '#7a5a00', 'center', 900);
  text(c, g.grade, 196, 244, 72, INK, 'center', 900);
  text(c, g.score.toLocaleString(), 470, 222, 76, '#0a6e8c', 'center', 900);
  text(c, 'POINTS', 470, 268, 17, INK, 'center', 900);
  const stats = [
    [`${g.caught}`, 'fish banked'], [`${g.longestChain}`, 'longest chain'], [`${g.casts}`, 'casts'],
    [`${g.codex.size}/${COUNTS.variants}`, 'codex forms'], [`${g.shells}`, 'shells left'],
  ];
  stats.forEach(([n, label], i) => {
    const x = 660 + (i % 3) * 190, y = 186 + Math.floor(i / 3) * 92;
    text(c, n, x, y, 36, INK, 'center', 900);
    text(c, label, x, y + 30, 14, '#38606f', 'center', 800);
  });
  if (g.rarest) {
    drawFish(c, 196, 398, 138, g.rarest.species.hue, g.rarest.pattern, 1);
    text(c, 'RAREST CATCH', 196, 452, 14, '#38606f', 'center', 900);
    text(c, `${g.rarest.name} · ${g.rarest.value} pts`, 196, 474, 16, INK, 'center', 900);
  }
  // 12-zone ledger, two columns of six
  text(c, 'ZONE LEDGER — casts · fish · best chain · score', 640, 348, 17, INK, 'center', 900);
  ZONES.forEach((z, i) => {
    const col = Math.floor(i / 6), row = i % 6;
    const x = 380 + col * 420, y = 382 + row * 52, L = g.ledger[i];
    c.fillStyle = i % 2 ? 'rgba(10,110,140,.08)' : 'rgba(255,216,61,.16)'; rr(c, x, y - 21, 400, 42, 9); c.fill();
    text(c, `${i + 1}. ${z.name}`, x + 14, y, 15.5, INK, 'left', 900);
    text(c, `${L.casts} casts · ${L.fish} fish · chain ${L.best} · ${L.score.toLocaleString()}`, x + 386, y, 14.5, '#0a6e8c', 'right', 800);
  });
  text(c, MECHANIC, 640, 716, 18, '#38606f', 'center', 900);
  button(c, 980, 690, 220, 44, 'PLAY AGAIN [Enter]', [], 'restart', 0, '#1b9e57');
}

export function draw(c, g, t) {
  buttons.length = 0;
  if (g.screen === 'atlas') drawAtlas(c, g, t);
  else if (g.screen === 'codex') drawCodex(c, g, t);
  else if (g.screen === 'end' || g.phase === 'end') drawEnd(c, g, t);
  else drawPlay(c, g, t);
  banner(c, g);
}

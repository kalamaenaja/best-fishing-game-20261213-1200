// CHAINFIN — predators hunt the fish on your hook: reel now, or hold for the chain.
import { newGame, offerBaits, cast, reel, hold, useTool, chooseUpgrade, autopilotStep, autopilot } from './engine.js';
import { draw, buttons, W, H } from './render.js';

const params = new URLSearchParams(location.search);
const seed = parseInt(params.get('seed') || '1', 10) || 1;
let g = newGame(seed);
offerBaits(g);

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
function resize() {
  const dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
}
addEventListener('resize', resize); resize();

let audio = null;
function blip(freq, dur = 0.09, type = 'sine', gain = 0.05) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), gn = audio.createGain();
    o.type = type; o.frequency.value = freq;
    gn.gain.setValueAtTime(gain, audio.currentTime);
    gn.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    o.connect(gn).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch { /* sound is optional */ }
}
const SOUNDS = { cast: [520, 0.12, 'sine'], reel: [880, 0.14, 'triangle'], hold: [660, 0.1, 'sine'], tool: [1180, 0.12, 'square'], upgrade: [740, 0.16, 'triangle'] };

function act(action, arg) {
  if (action === 'cast') cast(g, arg);
  else if (action === 'reel') reel(g);
  else if (action === 'hold') hold(g);
  else if (action === 'tool') useTool(g, arg);
  else if (action === 'upgrade') chooseUpgrade(g, arg);
  else if (action === 'screen') g.screen = arg;
  else if (action === 'restart') { g = newGame(seed + Math.floor(Math.random() * 9999)); offerBaits(g); }
  if (SOUNDS[action]) blip(...SOUNDS[action]);
  status.textContent = g.log;
  window.__game = g;
}

canvas.addEventListener('pointerdown', e => {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / W, rect.height / H);
  const ox = (rect.width - W * scale) / 2, oy = (rect.height - H * scale) / 2;
  const x = (e.clientX - rect.left - ox) / scale, y = (e.clientY - rect.top - oy) / scale;
  const b = [...buttons].reverse().find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  if (b) act(b.action, b.arg);
});

addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'a') act('screen', g.screen === 'atlas' ? 'play' : 'atlas');
  else if (k === 'c') act('screen', g.screen === 'codex' ? 'play' : 'codex');
  else if (k === 'escape') act('screen', 'play');
  else if (k === 'r') act('reel');
  else if (k === 'h' || k === ' ') { e.preventDefault(); act('hold'); }
  else if (k === 's' && g.phase === 'upgrade') act('upgrade', -1);
  else if (k === 'enter' && g.phase === 'end') act('restart');
  else if (['1', '2', '3'].includes(k)) {
    if (g.phase === 'bait') act('cast', Number(k) - 1);
    else if (g.phase === 'upgrade') act('upgrade', Number(k) - 1);
  }
  else if (k === 'f') act('tool', 'flash');
  else if (k === 't') act('tool', 'chum');
  else if (k === 'l') act('tool', 'slack');
  else if (k === 'j') act('tool', 'jerk');
});

// Screenshot staging: the autopilot plays the real rules to each state (fixed seed).
function stage(shot) {
  if (shot === 'cover') {
    // Play until a dramatic hooked moment: chain >= 3, predator 1 turn out, zone >= 2.
    for (let i = 0; i < 3000; i++) {
      if (g.phase === 'hooked' && g.chain.length >= 3 && g.predator && !g.predator.fled && g.predator.dist === 1 && g.zone >= 4) break;
      if (g.phase === 'hooked' && g.chain.length < 3 && g.predator && !g.predator.fled && g.predator.dist === 1) { useTool(g, g.predator.counter); continue; }
      autopilotStep(g);
      if (g.phase === 'end') break;
    }
    g.screen = 'play';
  } else if (shot === 'atlas') {
    for (let i = 0; i < 3000 && g.zone < 5 && g.phase !== 'end'; i++) autopilotStep(g);
    g.screen = 'atlas';
  } else if (shot === 'codex') {
    for (let i = 0; i < 3000 && g.codex.size < 64 && g.phase !== 'end'; i++) autopilotStep(g);
    g.screen = 'codex';
  } else if (shot === 'end') {
    autopilot(g);
    g.screen = 'end';
  }
  status.textContent = g.log;
}
const shot = params.get('shot');
if (shot) stage(shot);
window.__game = g;
window.__act = act;
window.__autopilot = () => { const n = autopilot(g); window.__game = g; return { steps: n, won: g.won, grade: g.grade, score: g.score, casts: g.casts, caught: g.caught, codex: g.codex.size, longest: g.longestChain }; };

function frame(t) {
  const dpr = Math.min(2, devicePixelRatio || 1);
  const scale = Math.min(innerWidth / W, innerHeight / H) * dpr;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0a364a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  draw(ctx, g, shot ? 1200 : t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

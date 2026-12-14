// CHAINFIN engine — pure rules, no DOM. The renderer and the autopilot both drive this.
import { SPECIES, PATTERNS, DEPTHS, ZONES, BAITS, PREDATORS, COUNTERS } from './data.js';

export function rng(seed) {
  let a = seed >>> 0 || 1;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function newGame(seed = 1) {
  return {
    seed, rand: rng(seed), screen: 'play', phase: 'bait', // bait | hooked | upgrade | end
    zone: 0, zoneFish: 0, casts: 0, turns: 0, score: 0, shells: 60, line: 100,
    chain: [], predator: null, bait: null, offers: [], codex: new Set(), caught: 0,
    longestChain: 0, rarest: null, ledger: ZONES.map(() => ({ casts: 0, fish: 0, best: 0, score: 0 })),
    log: 'Pick a bait. The first fish is never the whole story — something is always hunting it.',
    lastEvent: '', upgrades: { line: 0, bucket: 0, tools: 0 }, won: false, grade: '',
    ambientSeed: Math.floor(rng(seed * 7 + 3)() * 1e9),
  };
}

const pick = (g, arr) => arr[Math.floor(g.rand() * arr.length)];

export function offerBaits(g) {
  const pool = [...BAITS];
  g.offers = [];
  for (let i = 0; i < 3; i++) g.offers.push(pool.splice(Math.floor(g.rand() * pool.length), 1)[0]);
  if (Math.min(...g.offers.map(b => b.cost)) > g.shells) g.offers[0] = BAITS[0]; // Plain Bread Ball is always free
  g.phase = 'bait';
  return g.offers;
}

function rollFish(g) {
  const zone = ZONES[g.zone];
  const attract = g.bait ? g.bait.attract : 0;
  // Species weighted toward the zone depth; attraction shifts the roll toward rare species.
  let best = null, bestScore = -1;
  for (let i = 0; i < 3 + Math.min(4, attract); i++) {
    const sp = pick(g, SPECIES);
    const depthFit = 3 - Math.abs(sp.depth - zone.depth);
    const s = depthFit * 2 + sp.value / 30 + g.rand() * 2;
    if (s > bestScore) { bestScore = s; best = sp; }
  }
  const patRoll = g.rand() + attract * 0.012;
  const pat = patRoll > 0.965 ? 5 : patRoll > 0.90 ? 4 : patRoll > 0.78 ? 3 : patRoll > 0.58 ? 2 : patRoll > 0.34 ? 1 : 0;
  const depth = Math.max(0, Math.min(3, zone.depth + (g.rand() < 0.18 ? 1 : 0)));
  const value = Math.round(best.value * PATTERNS[pat].mult * DEPTHS[depth].mult);
  return { species: best, pattern: pat, depth, value, name: `${PATTERNS[pat].name} ${best.name}`, variantId: best.id * 24 + pat * 4 + depth };
}

function rollPredator(g) {
  const zone = ZONES[g.zone];
  const lo = Math.min(PREDATORS.length - 9, zone.depth * 6 + g.zone);
  const p = PREDATORS[lo + Math.floor(g.rand() * 9)];
  return { ...p, dist: p.dist, fled: false };
}

export function cast(g, baitIdx) {
  const bait = g.offers[baitIdx] || g.offers[0];
  if (g.shells < bait.cost) { g.log = `Not enough shells for ${bait.name} (${bait.cost}). Pick a cheaper bait.`; return false; }
  g.shells -= bait.cost; g.bait = bait; g.casts++; g.ledger[g.zone].casts++;
  g.chain = [rollFish(g)];
  g.predator = rollPredator(g);
  g.phase = 'hooked';
  g.log = `Hooked: ${g.chain[0].name} (${g.chain[0].value}). A ${g.predator.name} has its scent — ${g.predator.dist} turns out.`;
  g.lastEvent = 'HOOKED!';
  return true;
}

export const chainMult = g => 1 + (g.chain.length - 1) * 0.6;
export const chainValue = g => Math.round(g.chain.reduce((s, f) => s + f.value, 0) * chainMult(g) * (1 + g.upgrades.bucket * 0.15));
export function snapRisk(g) {
  if (!g.chain.length) return 0;
  const weight = g.chain.reduce((s, f) => s + f.species.len, 0);
  const depthSnap = Math.max(...g.chain.map(f => DEPTHS[f.depth].snap));
  const pred = g.predator && !g.predator.fled ? (4 - g.predator.dist) * 4 : 0;
  const steady = (g.bait ? g.bait.steady : 0) * 2 + g.upgrades.line * 5;
  return Math.max(2, Math.min(88, Math.round(4 + weight * 7 + depthSnap + pred - steady)));
}

export function forecast(g) {
  if (g.phase !== 'hooked' || !g.chain.length) return '';
  const p = g.predator, risk = snapRisk(g), val = chainValue(g);
  const counter = COUNTERS[p.counter];
  const holdVal = Math.round((g.chain.reduce((s, f) => s + f.value, 0) + 18) * (chainMult(g) + 0.6));
  if (p.fled) return `PLAN: REEL NOW banks ${g.chain.length} fish for ${val}. HOLD grows the chain toward ~${holdVal} at ${risk}% snap — the predator is gone, the line is the only enemy.`;
  const strike = p.dist <= 1 ? `NEXT TURN IT STRIKES and eats ${p.appetite} fish` : `it closes to ${p.dist - 1} turn${p.dist - 1 === 1 ? '' : 's'} out`;
  return `PLAN: REEL NOW banks ${g.chain.length} fish for ${val}, predator loses its target · HOLD = chain ${g.chain.length + 1} toward ~${holdVal}, ${risk}% snap, ${strike} · ${counter.tool} (${counter.cost} shells) counters it: ${counter.text}.`;
}

function bankChain(g, why) {
  const val = chainValue(g), n = g.chain.length;
  g.score += val; g.shells += Math.round(Math.sqrt(val) * 2) + n * 3; g.caught += n;
  g.longestChain = Math.max(g.longestChain, n);
  const L = g.ledger[g.zone]; L.fish += n; L.best = Math.max(L.best, n); L.score += val;
  for (const f of g.chain) { g.codex.add(f.variantId); if (!g.rarest || f.value > g.rarest.value) g.rarest = f; }
  g.zoneFish += n;
  g.log = `${why} Banked ${n} fish for ${val}. +${Math.round(val / 6) + n * 2} shells.`;
  g.lastEvent = `+${val}`;
  g.chain = []; g.predator = null;
  if (g.zoneFish >= ZONES[g.zone].quota) {
    if (g.zone >= ZONES.length - 1) return endGame(g, true);
    g.phase = 'upgrade';
    g.log += ` Zone cleared — ${ZONES[g.zone].name} quota met. Choose an upgrade or sail on.`;
  } else offerBaits(g);
}

export function reel(g) { if (g.phase === 'hooked' && g.chain.length) { g.turns++; bankChain(g, 'Reeled in clean.'); } }

export function hold(g) {
  if (g.phase !== 'hooked' || !g.chain.length) return;
  g.turns++;
  const risk = snapRisk(g);
  if (g.rand() * 100 < risk) {
    g.line -= 12; g.lastEvent = 'LINE SNAPPED!';
    g.log = `The line snapped at ${risk}% risk — the whole chain of ${g.chain.length} is gone. Line integrity ${Math.max(0, g.line)}%.`;
    g.chain = []; g.predator = null;
    if (g.line <= 0) return endGame(g, false);
    return offerBaits(g);
  }
  const f = rollFish(g); g.chain.push(f);
  g.log = `Held — a ${f.name} (${f.value}) joins the chain. Chain ×${chainMult(g).toFixed(1)}, worth ${chainValue(g)}.`;
  g.lastEvent = `CHAIN ×${chainMult(g).toFixed(1)}`;
  const p = g.predator;
  if (p && !p.fled) {
    p.dist--;
    if (p.dist <= 0) {
      const eaten = g.chain.splice(g.chain.length - Math.min(p.appetite, g.chain.length));
      g.line -= 5;
      g.log = `The ${p.name} struck and ate ${eaten.map(e => e.name).join(' + ')}! ${g.chain.length} fish left on the hook.`;
      g.lastEvent = 'PREDATOR STRIKE!';
      p.fled = true;
      if (!g.chain.length) { if (g.line <= 0) return endGame(g, false); g.predator = null; return offerBaits(g); }
    } else {
      g.log += ` The ${p.name} is ${p.dist} turn${p.dist === 1 ? '' : 's'} from your catch.`;
    }
  }
}

export function useTool(g, toolKey) {
  if (g.phase !== 'hooked' || !g.predator || g.predator.fled) return;
  const c = COUNTERS[toolKey];
  const cost = Math.max(0, c.cost - g.upgrades.tools);
  if (g.shells < cost) { g.log = `Not enough shells for ${c.tool} (${cost}).`; return; }
  g.shells -= cost; g.turns++;
  if (toolKey === g.predator.counter) {
    g.log = `${c.tool}: ${c.text}. The ${g.predator.name} flees — hold safely or reel rich.`;
    g.lastEvent = 'PREDATOR FLED!';
    g.predator.fled = true;
  } else {
    g.predator.dist = Math.max(1, g.predator.dist); // wrong tool: it keeps coming, turn spent
    g.predator.dist--;
    g.log = `${c.tool} was the wrong counter — the ${g.predator.name} shrugs it off and closes in. Its card says: ${COUNTERS[g.predator.counter].text}.`;
    g.lastEvent = 'WRONG COUNTER!';
    if (g.predator.dist <= 0) { g.predator.dist = 1; }
  }
}

export const UPGRADES = [
  { key: 'line', name: 'Braided Line', cost: 70, text: '−5% snap risk on every hold, forever' },
  { key: 'bucket', name: 'Gilded Bucket', cost: 85, text: '+15% score on every banked chain' },
  { key: 'tools', name: 'Tool Belt', cost: 60, text: 'every counter tool costs 1 shell less' },
];
export function chooseUpgrade(g, idx) {
  if (g.phase !== 'upgrade') return;
  if (idx >= 0) {
    const u = UPGRADES[idx];
    if (g.shells < u.cost) { g.log = `Not enough shells for ${u.name} (${u.cost}). Sail on or pick another.`; return; }
    g.shells -= u.cost; g.upgrades[u.key]++;
    g.log = `${u.name} fitted. ${u.text}.`;
  } else g.log = 'Sailed on without an upgrade — shells saved for baits and counters.';
  g.zone++; g.zoneFish = 0; g.line = Math.min(100, g.line + 20);
  offerBaits(g);
}

export function endGame(g, won) {
  g.won = won; g.phase = 'end'; g.screen = 'end';
  const s = g.score;
  g.grade = won ? (s >= 50000 ? 'S' : s >= 42000 ? 'A' : s >= 33000 ? 'B' : 'C') : (s >= 8000 ? 'C' : s >= 4000 ? 'D' : 'E');
  g.log = won ? 'Aurora Hollow cleared — the expedition is complete.' : 'The line gave out. The predators keep the rest.';
}

// Autopilot policy: plays the real rules. Used for screenshot staging + playthrough proof.
export function autopilotStep(g) {
  if (g.phase === 'bait') {
    let bi = g.offers.indexOf(g.offers.reduce((a,b)=>a.cost<=b.cost?a:b)), bs = -Infinity;
    g.offers.forEach((b, i) => { const s = b.attract * 2 + b.steady - b.cost * 0.7; if (g.shells >= b.cost && s > bs) { bs = s; bi = i; } });
    cast(g, bi); return;
  }
  if (g.phase === 'upgrade') {
    const idx = g.shells >= 160 ? (g.upgrades.line <= g.upgrades.bucket ? 0 : 1) : -1;
    chooseUpgrade(g, idx); return;
  }
  if (g.phase === 'hooked') {
    const p = g.predator, risk = snapRisk(g);
    if (p && !p.fled && p.dist <= 1 && g.chain.length >= 2 && g.shells >= COUNTERS[p.counter].cost) return useTool(g, p.counter);
    if (g.chain.length >= 4 || risk > 34 || (g.chain.length >= 3 && risk > 25)) return reel(g);
    if (p && !p.fled && p.dist <= 1 && g.chain.length >= 2 && g.shells < COUNTERS[p.counter].cost) return reel(g);
    if (p && !p.fled && p.dist <= 1 && g.chain.length >= 3) return reel(g);
    return hold(g);
  }
}
export function autopilot(g, maxSteps = 4000) {
  let n = 0;
  while (g.phase !== 'end' && n++ < maxSteps) autopilotStep(g);
  return n;
}

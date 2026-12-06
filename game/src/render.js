// render.js — paints the whole scene on the canvas: dusk sky, moonlit sea, the
// cliff, the clockwork lighthouse, Pip, old Marlow, and the props. Everything
// is drawn in code with gradients and shapes, so the game needs no image files.
// A tiny fixed-seed random keeps the stars and grass identical every load.

import { STAGE_W, STAGE_H } from './config.js';

// mulberry32: a small deterministic random from a fixed seed.
function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = seededRandom(20261206);
const STARS = Array.from({ length: 90 }, () => ({
  x: rand() * STAGE_W, y: rand() * 260, r: 0.6 + rand() * 1.6, tw: rand() * Math.PI * 2,
}));
const TUFTS = Array.from({ length: 46 }, () => ({
  x: rand() * STAGE_W, y: 500 + rand() * 200, h: 8 + rand() * 16,
}));
const FLOWERS = Array.from({ length: 14 }, () => ({
  x: rand() * STAGE_W, y: 520 + rand() * 180,
  color: ['#e86a8a', '#ffd97a', '#9ecfff'][Math.floor(rand() * 3)],
}));

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawScene(ctx, state, now) {
  drawSky(ctx, now);
  drawSea(ctx, now);
  drawCliff(ctx);
  drawLighthouse(ctx, state, now);
  drawProps(ctx, state);
  drawMarlow(ctx, state, now);
  drawPip(ctx, state, now);
  drawForeground(ctx);
  drawVignette(ctx);
}

function drawSky(ctx, now) {
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, '#1b1740');
  sky.addColorStop(0.45, '#4a2d63');
  sky.addColorStop(0.8, '#b65c43');
  sky.addColorStop(1, '#e8905a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_W, 430);

  // Stars, twinkling gently.
  for (const s of STARS) {
    const a = 0.35 + 0.55 * Math.abs(Math.sin(now / 900 + s.tw));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Low clouds catching the last light.
  ctx.fillStyle = 'rgba(232, 144, 90, 0.20)';
  ellipse(ctx, 250, 120, 180, 26);
  ellipse(ctx, 330, 150, 150, 22);
  ellipse(ctx, 1050, 90, 200, 24);

  // The moon, high over the sea.
  const glow = ctx.createRadialGradient(1120, 110, 10, 1120, 110, 120);
  glow.addColorStop(0, 'rgba(255, 246, 214, 0.9)');
  glow.addColorStop(0.35, 'rgba(255, 246, 214, 0.25)');
  glow.addColorStop(1, 'rgba(255, 246, 214, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(990, 0, 260, 240);
  ctx.fillStyle = '#fff6d8';
  ctx.beginPath();
  ctx.arc(1120, 110, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(210, 190, 150, 0.6)';
  ctx.beginPath();
  ctx.arc(1106, 98, 8, 0, Math.PI * 2);
  ctx.arc(1132, 122, 6, 0, Math.PI * 2);
  ctx.fill();
}

function drawSea(ctx, now) {
  const sea = ctx.createLinearGradient(0, 340, 0, 420);
  sea.addColorStop(0, '#e8905a');
  sea.addColorStop(0.25, '#7a5a6e');
  sea.addColorStop(1, '#1d2f4a');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 340, STAGE_W, 80);

  // Moonlight path on the water.
  ctx.fillStyle = 'rgba(255, 246, 214, 0.35)';
  for (let i = 0; i < 7; i++) {
    const w = 60 + i * 22;
    const y = 352 + i * 9;
    ctx.fillRect(1120 - w / 2 + Math.sin(now / 700 + i) * 6, y, w, 4);
  }
  // Wave lines.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const y = 356 + i * 11;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= STAGE_W; x += 80) ctx.quadraticCurveTo(x + 40, y + 5, x + 80, y);
    ctx.stroke();
  }
  // Two little ships heading for the light.
  drawShip(ctx, 180, 388, 1);
  drawShip(ctx, 1020, 404, 0.8);
}

function drawShip(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#141a2e';
  ctx.beginPath();
  ctx.moveTo(-34, 0); ctx.lineTo(34, 0); ctx.lineTo(24, 12); ctx.lineTo(-24, 12);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(-2, -26, 3, 26);
  ctx.fillStyle = '#f3e3c0';
  ctx.beginPath();
  ctx.moveTo(1, -26); ctx.lineTo(20, -8); ctx.lineTo(1, -8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffcf5c';
  ctx.beginPath(); ctx.arc(0, -4, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawCliff(ctx) {
  // The headland Pip and Marlow stand on.
  const cliff = ctx.createLinearGradient(0, 420, 0, STAGE_H);
  cliff.addColorStop(0, '#6b7a4a');
  cliff.addColorStop(0.12, '#5d6b3e');
  cliff.addColorStop(0.35, '#6e5136');
  cliff.addColorStop(1, '#3e2c1c');
  ctx.fillStyle = cliff;
  ctx.beginPath();
  ctx.moveTo(0, 430);
  ctx.quadraticCurveTo(220, 410, 480, 428);
  ctx.quadraticCurveTo(760, 444, 1000, 424);
  ctx.quadraticCurveTo(1180, 412, STAGE_W, 430);
  ctx.lineTo(STAGE_W, STAGE_H);
  ctx.lineTo(0, STAGE_H);
  ctx.closePath();
  ctx.fill();

  // The worn path from the gate to the tower door.
  ctx.fillStyle = '#8a6f4d';
  ctx.beginPath();
  ctx.moveTo(120, 720);
  ctx.quadraticCurveTo(300, 560, 560, 545);
  ctx.quadraticCurveTo(660, 540, 700, 555);
  ctx.lineTo(700, 720);
  ctx.lineTo(120, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let i = 0; i < 12; i++) ellipse(ctx, 180 + i * 42, 600 + Math.sin(i * 1.7) * 22, 16, 5);

  // Fence along the cliff edge.
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(60, 458); ctx.lineTo(520, 448);
  ctx.moveTo(60, 482); ctx.lineTo(520, 472);
  ctx.stroke();
  ctx.fillStyle = '#4a3220';
  for (const x of [70, 170, 270, 370, 470]) ctx.fillRect(x - 3, 444, 7, 46);
}

function drawLighthouse(ctx, state, now) {
  const cx = 700;
  // Tower: a tapered, red-and-cream striped tower.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - 52, 545);
  ctx.lineTo(cx - 30, 150);
  ctx.lineTo(cx + 30, 150);
  ctx.lineTo(cx + 52, 545);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = '#f3e3c0';
  ctx.fillRect(cx - 60, 140, 120, 410);
  ctx.fillStyle = '#b8433a';
  ctx.fillRect(cx - 60, 255, 120, 58);
  ctx.fillRect(cx - 60, 400, 120, 58);
  // Soft shading on the tower's right side.
  const shade = ctx.createLinearGradient(cx - 55, 0, cx + 55, 0);
  shade.addColorStop(0, 'rgba(0,0,0,0.16)');
  shade.addColorStop(0.5, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = shade;
  ctx.fillRect(cx - 60, 140, 120, 410);
  ctx.restore();

  // Gallery railing under the lantern room.
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(cx - 44, 136, 88, 10);
  ctx.fillStyle = '#4a3220';
  for (let x = cx - 40; x <= cx + 40; x += 10) ctx.fillRect(x, 118, 3, 18);

  // Lantern room: glass panes around the great lamp.
  ctx.fillStyle = '#2b2118';
  roundRect(ctx, cx - 34, 56, 68, 64, 6);
  ctx.fill();
  const lampGlow = state.won
    ? 'rgba(255, 214, 110, 0.95)'
    : 'rgba(120, 130, 140, 0.55)';
  ctx.fillStyle = lampGlow;
  ctx.fillRect(cx - 26, 64, 52, 48);
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 4;
  ctx.strokeRect(cx - 26, 64, 52, 48);
  ctx.beginPath();
  ctx.moveTo(cx, 64); ctx.lineTo(cx, 112);
  ctx.moveTo(cx - 26, 88); ctx.lineTo(cx + 26, 88);
  ctx.stroke();
  // Roof cap and finial.
  ctx.fillStyle = '#7a2e28';
  ctx.beginPath();
  ctx.moveTo(cx - 40, 58); ctx.lineTo(cx + 40, 58); ctx.lineTo(cx, 26);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffcf5c';
  ctx.beginPath(); ctx.arc(cx, 22, 5, 0, Math.PI * 2); ctx.fill();

  // When the lamp is lit, its beam sweeps the sea.
  if (state.won) {
    const angle = -0.42 + Math.sin(now / 2400) * 0.18;
    ctx.save();
    ctx.translate(cx, 88);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, -560, 0);
    beam.addColorStop(0, 'rgba(255, 224, 130, 0.55)');
    beam.addColorStop(1, 'rgba(255, 224, 130, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14); ctx.lineTo(-560, -90); ctx.lineTo(-560, 90); ctx.lineTo(0, 14);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    const halo = ctx.createRadialGradient(cx, 88, 4, cx, 88, 150);
    halo.addColorStop(0, 'rgba(255, 220, 130, 0.5)');
    halo.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(cx - 150, -62, 300, 300);
  }

  // Tower door: shut and locked, or swung open.
  if (state.doorOpen) {
    ctx.fillStyle = '#241708';
    roundRect(ctx, cx - 26, 458, 52, 88, 8);
    ctx.fill();
    ctx.fillStyle = '#ffcf5c';
    ctx.beginPath(); ctx.arc(cx - 4, 502, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6b4a26';
    ctx.save();
    ctx.translate(cx - 26, 458);
    ctx.rotate(-0.5);
    roundRect(ctx, -46, 0, 46, 88, 6);
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = '#5a3d24';
    roundRect(ctx, cx - 26, 458, 52, 88, 8);
    ctx.fill();
    ctx.strokeStyle = '#2b2118';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ffcf5c';
    ctx.beginPath(); ctx.arc(cx + 14, 502, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2b2118';
    ctx.beginPath(); ctx.arc(cx + 14, 502, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  // Two little windows on the tower.
  ctx.fillStyle = state.won ? '#ffdf8a' : '#2b3a4a';
  roundRect(ctx, cx - 20, 290, 16, 24, 6); ctx.fill();
  roundRect(ctx, cx + 4, 290, 16, 24, 6); ctx.fill();
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - 20, 290, 16, 24);
  ctx.strokeRect(cx + 4, 290, 16, 24);
}

function drawProps(ctx, state) {
  // Old toolbox by the path.
  ctx.fillStyle = '#7a3c10';
  roundRect(ctx, 168, 492, 78, 44, 6); ctx.fill();
  ctx.fillStyle = '#a8541c';
  roundRect(ctx, 168, 492, 78, 16, 6); ctx.fill();
  ctx.strokeStyle = '#3c1e08';
  ctx.lineWidth = 2;
  ctx.strokeRect(168, 492, 78, 44);
  ctx.fillStyle = '#ffcf5c';
  ctx.fillRect(200, 504, 14, 6);
  if (!state.hasKey) {
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath(); ctx.arc(232, 486, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(238, 482, 12, 4);
  }

  // Oil barrel by the fence.
  ctx.fillStyle = '#5a4a68';
  ctx.beginPath();
  ctx.moveTo(398, 470); ctx.lineTo(462, 470); ctx.lineTo(468, 534); ctx.lineTo(392, 534);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(396, 488); ctx.lineTo(464, 488);
  ctx.moveTo(394, 514); ctx.lineTo(466, 514);
  ctx.stroke();
  ctx.fillStyle = '#c96f2e';
  roundRect(ctx, 420, 450, 20, 22, 4); ctx.fill();
  ctx.fillStyle = '#8a4a16';
  ctx.beginPath();
  ctx.moveTo(440, 456); ctx.lineTo(458, 444); ctx.lineTo(458, 456);
  ctx.closePath(); ctx.fill();
}

function drawPip(ctx, state, now) {
  // Pip, the apprentice: teal coat, yellow scarf, brown hair, mid-stride on
  // the path, looking up at the tower.
  const x = 560, y = 505;
  const bob = Math.sin(now / 500) * 1.5;
  ctx.save();
  ctx.translate(x, y + bob);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, 0, 4, 26, 6);
  // Legs and boots.
  ctx.fillStyle = '#3a2c22';
  ctx.fillRect(-12, -34, 9, 30);
  ctx.fillRect(3, -34, 9, 30);
  ctx.fillStyle = '#241708';
  ctx.fillRect(-14, -8, 13, 8);
  ctx.fillRect(2, -8, 13, 8);
  // Coat.
  ctx.fillStyle = '#2e7d7b';
  roundRect(ctx, -20, -78, 40, 48, 10);
  ctx.fill();
  ctx.fillStyle = '#256664';
  ctx.fillRect(-20, -52, 40, 6);
  // Scarf, fluttering.
  ctx.fillStyle = '#ffcf5c';
  ctx.fillRect(-14, -80, 28, 8);
  ctx.save();
  ctx.translate(12, -76);
  ctx.rotate(0.3 + Math.sin(now / 400) * 0.08);
  ctx.fillRect(0, -3, 20, 6);
  ctx.restore();
  // Arms: one pointing up at the lamp.
  ctx.strokeStyle = '#2e7d7b';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, -66); ctx.lineTo(-30, -48);
  ctx.moveTo(16, -66); ctx.lineTo(30, -88);
  ctx.stroke();
  ctx.fillStyle = '#f3c99b';
  ctx.beginPath(); ctx.arc(-31, -47, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(31, -89, 5, 0, Math.PI * 2); ctx.fill();
  // Head and hair.
  ctx.fillStyle = '#f3c99b';
  ctx.beginPath(); ctx.arc(0, -94, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6b4a26';
  ctx.beginPath();
  ctx.arc(0, -97, 15, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-15, -100, 30, 7);
  // Eyes, looking up.
  ctx.fillStyle = '#2b2118';
  ctx.beginPath(); ctx.arc(-5, -94, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(6, -95, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawMarlow(ctx, state, now) {
  // Old Marlow, the keeper: navy coat, grey beard, flat cap, leaning on his
  // stick beside the tower door, watching Pip work.
  const x = 905, y = 505;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, 0, 4, 28, 6);
  // Stick.
  ctx.strokeStyle = '#6b4a26';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(30, -6); ctx.lineTo(34, -86);
  ctx.stroke();
  // Legs.
  ctx.fillStyle = '#2b2b3a';
  ctx.fillRect(-13, -40, 10, 36);
  ctx.fillRect(3, -40, 10, 36);
  ctx.fillStyle = '#1a1a24';
  ctx.fillRect(-15, -8, 14, 8);
  ctx.fillRect(2, -8, 14, 8);
  // Long navy coat.
  ctx.fillStyle = '#2c3a5e';
  roundRect(ctx, -22, -96, 44, 60, 10);
  ctx.fill();
  ctx.fillStyle = '#ffcf5c';
  ctx.fillRect(-3, -92, 6, 52);
  // Beard.
  ctx.fillStyle = '#d8d2c4';
  ctx.beginPath();
  ctx.moveTo(-12, -108); ctx.lineTo(12, -108); ctx.lineTo(0, -76);
  ctx.closePath(); ctx.fill();
  // Head.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(0, -112, 15, 0, Math.PI * 2); ctx.fill();
  // Flat cap.
  ctx.fillStyle = '#3a2c22';
  ctx.beginPath();
  ctx.arc(0, -120, 15, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-16, -122, 32, 5);
  // Bushy eyebrows and eyes.
  ctx.fillStyle = '#d8d2c4';
  ctx.fillRect(-11, -117, 9, 3);
  ctx.fillRect(2, -117, 9, 3);
  ctx.fillStyle = '#2b2118';
  ctx.beginPath(); ctx.arc(-6, -112, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(6, -112, 1.8, 0, Math.PI * 2); ctx.fill();
  // Arm resting toward Pip.
  ctx.strokeStyle = '#2c3a5e';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-18, -84); ctx.lineTo(-30, -62);
  ctx.stroke();
  ctx.restore();
}

function drawForeground(ctx) {
  // Grass tufts and wildflowers along the cliff's front edge.
  ctx.strokeStyle = '#4a5a34';
  ctx.lineWidth = 2;
  for (const t of TUFTS) {
    ctx.beginPath();
    ctx.moveTo(t.x, t.y);
    ctx.lineTo(t.x - 4, t.y - t.h);
    ctx.moveTo(t.x + 3, t.y);
    ctx.lineTo(t.x + 5, t.y - t.h * 0.8);
    ctx.stroke();
  }
  for (const f of FLOWERS) {
    ctx.fillStyle = f.color;
    ctx.beginPath(); ctx.arc(f.x, f.y, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffdf8a';
    ctx.beginPath(); ctx.arc(f.x, f.y, 1.5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawVignette(ctx) {
  const v = ctx.createRadialGradient(640, 360, 320, 640, 360, 780);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
}

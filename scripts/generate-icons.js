/**
 * Gera ícones placeholder com as cores gaúchas do app.
 * Run: node scripts/generate-icons.js
 *
 * Substitua os PNGs gerados por arte final de produção.
 *
 * Requer pngjs (já no node_modules):
 *   npm install pngjs  ← só se falhar
 */
const fs   = require('fs');
const path = require('path');
const { PNG } = require('pngjs');

// ─── Paleta ───────────────────────────────────────────────────────────────────
const WOOD_DARK  = [0x3E, 0x27, 0x23]; // #3E2723 — fundo
const GOLD       = [0xF9, 0xA8, 0x25]; // #F9A825 — borda / detalhes
const RED        = [0xC6, 0x28, 0x28]; // #C62828 — acento

// ─── Helpers ──────────────────────────────────────────────────────────────────
function setPixel(png, x, y, r, g, b, a = 255) {
  if (x < 0 || x >= png.width || y < 0 || y >= png.height) return;
  const idx = (png.width * y + x) * 4;
  png.data[idx]     = r;
  png.data[idx + 1] = g;
  png.data[idx + 2] = b;
  png.data[idx + 3] = a;
}

function fillRect(png, x0, y0, w, h, [r, g, b]) {
  for (let y = y0; y < y0 + h; y++)
    for (let x = x0; x < x0 + w; x++)
      setPixel(png, x, y, r, g, b);
}

function drawBorder(png, thickness, [r, g, b]) {
  const { width: W, height: H } = png;
  fillRect(png, 0,           0,           W,         thickness, [r, g, b]);
  fillRect(png, 0,           H-thickness, W,         thickness, [r, g, b]);
  fillRect(png, 0,           0,           thickness, H,         [r, g, b]);
  fillRect(png, W-thickness, 0,           thickness, H,         [r, g, b]);
}

// Círculo sólido
function fillCircle(png, cx, cy, radius, [r, g, b]) {
  for (let y = cy - radius; y <= cy + radius; y++)
    for (let x = cx - radius; x <= cx + radius; x++)
      if ((x - cx) ** 2 + (y - cy) ** 2 <= radius ** 2)
        setPixel(png, x, y, r, g, b);
}

// Anel (círculo vazado)
function drawRing(png, cx, cy, outerR, innerR, [r, g, b]) {
  for (let y = cy - outerR; y <= cy + outerR; y++)
    for (let x = cx - outerR; x <= cx + outerR; x++) {
      const d2 = (x - cx) ** 2 + (y - cy) ** 2;
      if (d2 <= outerR ** 2 && d2 >= innerR ** 2)
        setPixel(png, x, y, r, g, b);
    }
}

// Cruz (símbolo central simples)
function drawCross(png, cx, cy, armLen, thick, [r, g, b]) {
  fillRect(png, cx - thick, cy - armLen, thick * 2, armLen * 2, [r, g, b]);
  fillRect(png, cx - armLen, cy - thick, armLen * 2, thick * 2, [r, g, b]);
}

// ─── Gerador de ícone ─────────────────────────────────────────────────────────
function makeIcon(size) {
  const png = new PNG({ width: size, height: size, colorType: 2 });
  const mid  = size / 2;
  const t    = Math.max(1, Math.floor(size / 64)); // espessura escalonada

  // Fundo madeira
  fillRect(png, 0, 0, size, size, WOOD_DARK);

  // Anel externo dourado
  drawRing(png, mid, mid, mid * 0.9, mid * 0.82, GOLD);

  // Círculo vermelho central
  fillCircle(png, mid, mid, mid * 0.6, RED);

  // Cruz dourada sobre o vermelho
  const arm = Math.floor(mid * 0.3);
  drawCross(png, mid, mid, arm, Math.max(2, t * 3), GOLD);

  // Borda quadrada dourada fina
  drawBorder(png, Math.max(2, t * 2), GOLD);

  return png;
}

// Splash: retangular, fundo madeira + círculo central
function makeSplash(w, h) {
  const png = new PNG({ width: w, height: h, colorType: 2 });
  const cx  = w / 2, cy = h / 2;
  const r   = Math.min(w, h) * 0.3;

  fillRect(png, 0, 0, w, h, WOOD_DARK);
  drawRing(png, cx, cy, r, r * 0.84, GOLD);
  fillCircle(png, cx, cy, r * 0.68, RED);
  const arm = Math.floor(r * 0.38);
  const t   = Math.max(3, Math.floor(r / 10));
  drawCross(png, cx, cy, arm, t, GOLD);
  drawBorder(png, Math.max(4, Math.floor(Math.min(w,h) / 80)), GOLD);

  return png;
}

// ─── Salvar ───────────────────────────────────────────────────────────────────
function save(png, filepath) {
  const buf = PNG.sync.write(png);
  fs.writeFileSync(filepath, buf);
  console.log(`  ✓ ${path.basename(filepath)}  (${png.width}×${png.height})`);
}

const outDir = path.join(__dirname, '..', 'assets');
fs.mkdirSync(outDir, { recursive: true });

console.log('\nGerando ícones gaúchos...\n');
save(makeIcon(1024),         path.join(outDir, 'icon.png'));
save(makeIcon(1024),         path.join(outDir, 'adaptive-icon.png'));
save(makeIcon(48),           path.join(outDir, 'favicon.png'));
save(makeSplash(1284, 2778), path.join(outDir, 'splash-icon.png'));

console.log('\nPronto! Substitua por arte final para produção.\n');

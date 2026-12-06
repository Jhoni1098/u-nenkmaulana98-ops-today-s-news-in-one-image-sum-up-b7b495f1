// THE WORLD TODAY — Sunday 6 December 2026
// A program that draws one newspaper front page (1024x1024 PNG) summing up
// the world news of Sunday 6 December 2026, and writes it to /output/entry.png.
// Pure Node, no dependencies, no network: every glyph, story and pixel is in
// this file. The image is built from a tiny 5x7 bitmap font scaled up, a
// hand-rolled PNG encoder (zlib + CRC32), and flat vector pictograms drawn
// with rectangles, circles, triangles and lines.
import * as fs from "node:fs";
import * as path from "node:path";
import { deflateSync } from "node:zlib";

// ---------------------------------------------------------------------------
// 5x7 bitmap font. Each glyph is 7 rows of 5 bits ("1" = ink).
// ---------------------------------------------------------------------------
const GLYPHS: Record<string, string> = {
  A: "01110/10001/10001/11111/10001/10001/10001",
  B: "11110/10001/10001/11110/10001/10001/11110",
  C: "01110/10001/10000/10000/10000/10001/01110",
  D: "11110/10001/10001/10001/10001/10001/11110",
  E: "11111/10000/10000/11110/10000/10000/11111",
  F: "11111/10000/10000/11110/10000/10000/10000",
  G: "01110/10001/10000/10111/10001/10001/01111",
  H: "10001/10001/10001/11111/10001/10001/10001",
  I: "01110/00100/00100/00100/00100/00100/01110",
  J: "00111/00010/00010/00010/00010/10010/01100",
  K: "10001/10010/10100/11000/10100/10010/10001",
  L: "10000/10000/10000/10000/10000/10000/11111",
  M: "10001/11011/10101/10101/10001/10001/10001",
  N: "10001/11001/10101/10011/10001/10001/10001",
  O: "01110/10001/10001/10001/10001/10001/01110",
  P: "11110/10001/10001/11110/10000/10000/10000",
  Q: "01110/10001/10001/10001/10101/10010/01101",
  R: "11110/10001/10001/11110/10100/10010/10001",
  S: "01111/10000/10000/01110/00001/00001/11110",
  T: "11111/00100/00100/00100/00100/00100/00100",
  U: "10001/10001/10001/10001/10001/10001/01110",
  V: "10001/10001/10001/10001/10001/01010/00100",
  W: "10001/10001/10001/10101/10101/10101/01010",
  X: "10001/10001/01010/00100/01010/10001/10001",
  Y: "10001/10001/01010/00100/00100/00100/00100",
  Z: "11111/00001/00010/00100/01000/10000/11111",
  a: "00000/00000/01110/00001/01111/10001/01111",
  b: "10000/10000/10110/11001/10001/10001/11110",
  c: "00000/00000/01110/10001/10000/10001/01110",
  d: "00001/00001/01101/10011/10001/10001/01111",
  e: "00000/00000/01110/10001/11111/10000/01110",
  f: "00110/01000/01000/11110/01000/01000/01000",
  g: "00000/01111/10001/10001/01111/00001/01110",
  h: "10000/10000/10110/11001/10001/10001/10001",
  i: "00100/00000/01100/00100/00100/00100/01110",
  j: "00010/00000/00110/00010/00010/00010/01100",
  k: "10000/10000/10010/10100/11000/10100/10010",
  l: "01100/00100/00100/00100/00100/00100/01110",
  m: "00000/00000/11010/10101/10101/10101/10101",
  n: "00000/00000/10110/11001/10001/10001/10001",
  o: "00000/00000/01110/10001/10001/10001/01110",
  p: "00000/00000/10110/11001/10001/11110/10000",
  q: "00000/00000/01101/10011/10001/01111/00001",
  r: "00000/00000/10110/11001/10000/10000/10000",
  s: "00000/00000/01111/10000/01110/00001/11110",
  t: "01000/01000/11100/01000/01000/01000/00110",
  u: "00000/00000/10001/10001/10001/10011/01101",
  v: "00000/00000/10001/10001/10001/01010/00100",
  w: "00000/00000/10001/10101/10101/10101/01010",
  x: "00000/00000/10001/01010/00100/01010/10001",
  y: "00000/00000/10001/10001/01111/00001/01110",
  z: "00000/00000/11111/00010/00100/01000/11111",
  "0": "01110/10001/10011/10101/11001/10001/01110",
  "1": "00100/01100/00100/00100/00100/00100/01110",
  "2": "01110/10001/00001/00110/01000/10000/11111",
  "3": "11111/00010/00100/00010/00001/10001/01110",
  "4": "00010/00110/01010/10010/11111/00010/00010",
  "5": "11111/10000/11110/00001/00001/10001/01110",
  "6": "00110/01000/10000/11110/10001/10001/01110",
  "7": "11111/00001/00010/00100/01000/01000/01000",
  "8": "01110/10001/10001/01110/10001/10001/01110",
  "9": "01110/10001/10001/01111/00001/00010/01100",
  " ": "00000/00000/00000/00000/00000/00000/00000",
  ".": "00000/00000/00000/00000/00000/01100/01100",
  ",": "00000/00000/00000/00000/01100/00100/01000",
  ":": "00000/01100/01100/00000/01100/01100/00000",
  ";": "00000/01100/01100/00000/01100/00100/01000",
  "'": "00100/00100/01000/00000/00000/00000/00000",
  '"': "01010/01010/00000/00000/00000/00000/00000",
  "!": "00100/00100/00100/00100/00100/00000/00100",
  "?": "01110/10001/00001/00110/00100/00000/00100",
  "-": "00000/00000/00000/01110/00000/00000/00000",
  "(": "00010/00100/01000/01000/01000/00100/00010",
  ")": "01000/00100/00010/00010/00010/00100/01000",
  "/": "00001/00010/00010/00100/01000/01000/10000",
  "%": "11001/11010/00010/00100/01000/01011/10011",
  "&": "01100/10010/10100/01000/10101/10010/01101",
  "+": "00000/00100/00100/11111/00100/00100/00000",
  "=": "00000/00000/11111/00000/11111/00000/00000",
  "*": "00000/10101/01110/11111/01110/10101/00000",
  "[": "01110/01000/01000/01000/01000/01000/01110",
  "]": "01110/00010/00010/00010/00010/00010/01110",
  $: "00100/01111/10100/01110/00101/11110/00100",
  "#": "01010/01010/11111/01010/11111/01010/01010",
  "@": "01110/10001/10111/10101/10110/10000/01110",
  _: "00000/00000/00000/00000/00000/00000/11111",
  "<": "00010/00100/01000/10000/01000/00100/00010",
  ">": "01000/00100/00010/00001/00010/00100/01000",
};

// ---------------------------------------------------------------------------
// PNG encoder (RGB, 8-bit, filter 0) — hand-rolled, zlib from Node built-ins.
// ---------------------------------------------------------------------------
const CRC_TABLE: Uint32Array = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(8 + data.length + 4);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, "ascii"), data])), 8 + data.length);
  return out;
}

function encodePng(width: number, height: number, rgb: Uint8Array): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type 2 = RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const raw = Buffer.alloc(height * (1 + width * 3));
  for (let y = 0; y < height; y++) {
    raw[y * (1 + width * 3)] = 0;
    raw.set(rgb.subarray(y * width * 3, (y + 1) * width * 3), y * (1 + width * 3) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------------------
// Canvas: a flat RGB buffer with rect / circle / triangle / line / text.
// ---------------------------------------------------------------------------
type RGB = [number, number, number];

class Canvas {
  readonly w: number;
  readonly h: number;
  readonly buf: Uint8Array;
  constructor(w: number, h: number, bg: RGB) {
    this.w = w;
    this.h = h;
    this.buf = new Uint8Array(w * h * 3);
    this.fillRect(0, 0, w, h, bg);
  }
  px(x: number, y: number, c: RGB): void {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 3;
    this.buf[i] = c[0];
    this.buf[i + 1] = c[1];
    this.buf[i + 2] = c[2];
  }
  fillRect(x: number, y: number, w: number, h: number, c: RGB): void {
    const x0 = Math.max(0, Math.floor(x));
    const y0 = Math.max(0, Math.floor(y));
    const x1 = Math.min(this.w, Math.ceil(x + w));
    const y1 = Math.min(this.h, Math.ceil(y + h));
    for (let yy = y0; yy < y1; yy++) {
      for (let xx = x0; xx < x1; xx++) this.px(xx, yy, c);
    }
  }
  rect(x: number, y: number, w: number, h: number, c: RGB, t = 1): void {
    this.fillRect(x, y, w, t, c);
    this.fillRect(x, y + h - t, w, t, c);
    this.fillRect(x, y, t, h, c);
    this.fillRect(x + w - t, y, t, h, c);
  }
  line(x0: number, y0: number, x1: number, y1: number, c: RGB, t = 1): void {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const steps = Math.max(Math.abs(dx), Math.abs(dy), 1);
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(x0 + (dx * i) / steps);
      const y = Math.round(y0 + (dy * i) / steps);
      for (let a = 0; a < t; a++) for (let b = 0; b < t; b++) this.px(x + a, y + b, c);
    }
  }
  circle(cx: number, cy: number, r: number, c: RGB): void {
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        if (x * x + y * y <= r * r) this.px(cx + x, cy + y, c);
      }
    }
  }
  // Filled triangle via scanline interpolation.
  triangle(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, c: RGB): void {
    const minY = Math.max(0, Math.min(ay, by, cy));
    const maxY = Math.min(this.h - 1, Math.max(ay, by, cy));
    for (let y = minY; y <= maxY; y++) {
      const xs: number[] = [];
      const edges: Array<[number, number, number, number]> = [
        [ax, ay, bx, by],
        [bx, by, cx, cy],
        [cx, cy, ax, ay],
      ];
      for (const [x0, y0, x1, y1] of edges) {
        if ((y0 <= y && y < y1) || (y1 <= y && y < y0)) {
          xs.push(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0));
        }
      }
      if (xs.length >= 2) {
        const lo = Math.min(...xs);
        const hi = Math.max(...xs);
        for (let x = Math.ceil(lo); x <= hi; x++) this.px(x, y, c);
      }
    }
  }
  // Draw one glyph of the 5x7 font at (x,y), scaled by s.
  glyph(ch: string, x: number, y: number, s: number, c: RGB): void {
    const g = GLYPHS[ch] ?? GLYPHS["?"];
    const rows = g.split("/");
    for (let r = 0; r < 7; r++) {
      for (let col = 0; col < 5; col++) {
        if (rows[r][col] === "1") this.fillRect(x + col * s, y + r * s, s, s, c);
      }
    }
  }
  textWidth(text: string, s: number): number {
    return text.length * 6 * s - s; // 5px glyph + 1px gap, no trailing gap
  }
  drawText(x: number, y: number, text: string, s: number, c: RGB): void {
    let cx = x;
    for (const ch of text) {
      this.glyph(ch, cx, y, s, c);
      cx += 6 * s;
    }
  }
  drawTextCentred(cx: number, y: number, text: string, s: number, c: RGB): void {
    this.drawText(cx - Math.floor(this.textWidth(text, s) / 2), y, text, s, c);
  }
}

// Word-wrap: greedy, returns lines that fit maxChars per line.
function wrap(text: string, maxChars: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if (cur === "") {
      cur = w;
    } else if (cur.length + 1 + w.length <= maxChars) {
      cur += " " + w;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur !== "") lines.push(cur);
  return lines;
}

// ---------------------------------------------------------------------------
// Palette and story data — every story dated and sourced on the page.
// ---------------------------------------------------------------------------
const PAPER: RGB = [247, 243, 232];
const INK: RGB = [26, 26, 26];
const RED: RGB = [163, 22, 33];
const GREY: RGB = [90, 86, 78];
const LIGHT: RGB = [255, 252, 244];
const RULE: RGB = [200, 192, 172];

interface Story {
  kicker: string;
  headline: string[]; // pre-split lines, scale 3 or 4
  body: string;
  source: string;
  scene: "mine" | "capitol" | "skyline" | "tanker" | "dam";
}

const LEAD: Story = {
  kicker: "LEAD STORY  -  PAKISTAN",
  headline: ["Barrick halts Reko Diq", "mine, 8 hostages killed"],
  body: "Militants seized about two dozen workers at the copper and gold project in Balochistan. Eight hostages - five Pakistanis, two South Africans and one Australian - were killed before troops retook the camp and Barrick suspended all work at the site.",
  source: "Source: Associated Press  -  6 December 2026",
  scene: "mine",
};

const CARDS: Story[] = [
  {
    kicker: "UNITED STATES",
    headline: ["Schumer to retire", "in 2028"],
    body: "Senate leader Chuck Schumer will not seek another term in 2028, ending nearly 50 years in Congress.",
    source: "Source: New York Times - 6 Dec 2026",
    scene: "capitol",
  },
  {
    kicker: "MIDDLE EAST",
    headline: ["Israel kills Hamas", "military chief"],
    body: "Israel announced it had killed the military chief of Hamas in Gaza, the IDF said.",
    source: "Source: IDF - 6 Dec 2026",
    scene: "skyline",
  },
  {
    kicker: "STRAIT OF HORMUZ",
    headline: ["Five tankers", "ablaze off Hormuz"],
    body: "Iran said five tankers caught fire in what it called an illegal ship-to-ship oil transfer.",
    source: "Source: Iran - 6 Dec 2026",
    scene: "tanker",
  },
  {
    kicker: "UKRAINE",
    headline: ["Ukraine: 12 killed", "in Russian strikes"],
    body: "Russian strikes killed 12 people and hit the Kaniv dam, Kyiv said. The CIA chief said no deal is likely until spring.",
    source: "Source: Kyiv / NBC News - 6 Dec 2026",
    scene: "dam",
  },
];

const TICKER: string[] = [
  "AUSTRALIA: under-16 social media ban hits 1.5m accounts - ABC, 6 Dec 2026",
  "GAMBIA: voters await results after presidential vote closes - 6 Dec 2026",
  "FORT HOOD: first US military execution since 1961 - Nidal Hasan put to death by firing squad on Saturday - US Army, 5 Dec 2026",
];

// ---------------------------------------------------------------------------
// Pictograms — flat vector scenes, one per story.
// ---------------------------------------------------------------------------
function drawScene(cv: Canvas, kind: Story["scene"], x: number, y: number, w: number, h: number): void {
  const SKY: RGB = [178, 205, 224];
  const SUN: RGB = [232, 178, 66];
  cv.fillRect(x, y, w, h, SKY);
  cv.circle(x + w - 26, y + 24, 15, SUN);
  if (kind === "mine") {
    // Desert mountains, mine entrance, haul truck.
    cv.triangle(x, y + h, x + w * 0.45, y + h * 0.25, x + w * 0.8, y + h, [146, 110, 78]);
    cv.triangle(x + w * 0.35, y + h, x + w * 0.75, y + h * 0.1, x + w, y + h, [120, 88, 60]);
    cv.fillRect(x, y + h * 0.78, w, h * 0.22, [196, 164, 120]);
    cv.fillRect(x + w * 0.12, y + h * 0.58, w * 0.3, h * 0.2, [52, 44, 38]); // tunnel mouth
    cv.triangle(x + w * 0.12, y + h * 0.58, x + w * 0.27, y + h * 0.42, x + w * 0.42, y + h * 0.58, [52, 44, 38]);
    cv.fillRect(x + w * 0.58, y + h * 0.62, w * 0.3, h * 0.14, [232, 178, 66]); // truck bed
    cv.fillRect(x + w * 0.52, y + h * 0.68, w * 0.08, h * 0.08, [232, 178, 66]); // cab
    cv.circle(x + w * 0.62, y + h * 0.78, 7, INK);
    cv.circle(x + w * 0.8, y + h * 0.78, 7, INK);
  } else if (kind === "capitol") {
    // Capitol dome and columns.
    cv.fillRect(x, y + h * 0.8, w, h * 0.2, [106, 140, 96]);
    cv.fillRect(x + w * 0.18, y + h * 0.55, w * 0.64, h * 0.25, [232, 228, 214]);
    for (let i = 0; i < 5; i++) {
      cv.fillRect(x + w * (0.22 + i * 0.12), y + h * 0.55, w * 0.05, h * 0.25, [180, 174, 158]);
    }
    cv.fillRect(x + w * 0.14, y + h * 0.5, w * 0.72, h * 0.05, [232, 228, 214]);
    // Dome: stacked arcs approximated with circles + a rect base.
    cv.circle(x + w * 0.5, y + h * 0.52, w * 0.26, [232, 228, 214]);
    cv.fillRect(x + w * 0.24, y + h * 0.52, w * 0.52, h * 0.03, [232, 228, 214]);
    cv.fillRect(x + w * 0.48, y + h * 0.12, w * 0.04, h * 0.16, [90, 86, 78]);
    cv.fillRect(x + w * 0.46, y + h * 0.1, w * 0.08, h * 0.03, RED);
    cv.circle(x + w * 0.5, y + h * 0.1, 4, RED);
  } else if (kind === "skyline") {
    // City skyline with a smoke plume.
    cv.fillRect(x, y + h * 0.82, w, h * 0.18, [120, 118, 110]);
    const heights = [0.42, 0.6, 0.34, 0.55, 0.46];
    for (let i = 0; i < 5; i++) {
      const bw = w * 0.17;
      const bx = x + w * 0.03 + i * w * 0.19;
      const bh = h * heights[i];
      cv.fillRect(bx, y + h * 0.82 - bh, bw, bh, [88, 84, 76]);
      for (let wy = 0; wy < 3; wy++) {
        for (let wx = 0; wx < 2; wx++) {
          cv.fillRect(bx + 4 + wx * (bw / 2), y + h * 0.82 - bh + 6 + wy * 12, 5, 6, [232, 200, 90]);
        }
      }
    }
    cv.circle(x + w * 0.68, y + h * 0.3, 12, [120, 118, 112]);
    cv.circle(x + w * 0.62, y + h * 0.22, 9, [140, 138, 130]);
    cv.circle(x + w * 0.72, y + h * 0.18, 8, [150, 148, 140]);
  } else if (kind === "tanker") {
    // Sea, oil tanker, flames and smoke.
    cv.fillRect(x, y + h * 0.62, w, h * 0.38, [46, 96, 138]);
    cv.line(x, y + h * 0.7, x + w, y + h * 0.7, [120, 170, 205], 2);
    cv.line(x, y + h * 0.85, x + w, y + h * 0.85, [120, 170, 205], 2);
    cv.fillRect(x + w * 0.12, y + h * 0.5, w * 0.68, h * 0.14, [52, 52, 54]); // hull
    cv.triangle(x + w * 0.8, y + h * 0.5, x + w * 0.92, y + h * 0.64, x + w * 0.8, y + h * 0.64, [52, 52, 54]);
    cv.fillRect(x + w * 0.18, y + h * 0.38, w * 0.1, h * 0.12, [200, 196, 184]);
    cv.fillRect(x + w * 0.32, y + h * 0.4, w * 0.14, h * 0.1, [200, 120, 60]);
    cv.fillRect(x + w * 0.5, y + h * 0.4, w * 0.14, h * 0.1, [200, 120, 60]);
    // Flames above the deck.
    cv.triangle(x + w * 0.34, y + h * 0.4, x + w * 0.38, y + h * 0.22, x + w * 0.42, y + h * 0.4, [232, 120, 30]);
    cv.triangle(x + w * 0.52, y + h * 0.4, x + w * 0.57, y + h * 0.26, x + w * 0.62, y + h * 0.4, [240, 170, 40]);
    cv.circle(x + w * 0.38, y + h * 0.16, 7, [110, 110, 108]);
    cv.circle(x + w * 0.44, y + h * 0.1, 6, [130, 130, 128]);
  } else {
    // dam: wall, reservoir and hills.
    cv.triangle(x, y + h, x + w * 0.3, y + h * 0.35, x + w * 0.6, y + h, [110, 140, 96]);
    cv.triangle(x + w * 0.55, y + h, x + w * 0.85, y + h * 0.45, x + w, y + h, [96, 124, 84]);
    cv.fillRect(x, y + h * 0.55, w, h * 0.2, [140, 138, 130]); // dam wall
    cv.fillRect(x, y + h * 0.75, w, h * 0.25, [70, 120, 160]); // river
    for (let i = 0; i < 5; i++) {
      cv.fillRect(x + w * (0.08 + i * 0.18), y + h * 0.58, w * 0.06, h * 0.14, [110, 108, 100]);
    }
    cv.line(x, y + h * 0.82, x + w, y + h * 0.82, [150, 190, 215], 2);
  }
  cv.rect(x, y, w, h, [120, 112, 96], 2);
}

// ---------------------------------------------------------------------------
// Page layout.
// ---------------------------------------------------------------------------
function drawPage(): Canvas {
  const W = 1024;
  const H = 1024;
  const cv = new Canvas(W, H, PAPER);
  const M = 26; // margin

  // ---- Masthead ------------------------------------------------------------
  cv.drawTextCentred(W / 2, 30, "THE WORLD TODAY", 8, INK);
  cv.fillRect(M, 96, W - 2 * M, 4, RED);
  cv.fillRect(M, 104, W - 2 * M, 2, INK);
  cv.drawText(M, 116, "SUNDAY 6 DECEMBER 2026", 3, RED);
  const right = "THE DAY'S WORLD NEWS ON ONE PAGE";
  cv.drawText(W - M - cv.textWidth(right, 2), 120, right, 2, GREY);

  // ---- Lead story ----------------------------------------------------------
  const leadY = 150;
  const leadH = 296;
  cv.fillRect(M, leadY, W - 2 * M, leadH, LIGHT);
  cv.rect(M, leadY, W - 2 * M, leadH, INK, 2);
  const imgX = M + 16;
  const imgY = leadY + 16;
  const imgW = 300;
  const imgH = leadH - 32;
  drawScene(cv, LEAD.scene, imgX, imgY, imgW, imgH);
  const tx = imgX + imgW + 20;
  const tw = W - M - 16 - tx;
  cv.drawText(tx, leadY + 18, LEAD.kicker, 2, RED);
  let y = leadY + 44;
  for (const line of LEAD.headline) {
    cv.drawText(tx, y, line, 4, INK);
    y += 36;
  }
  y += 6;
  const bodyChars = Math.floor(tw / (6 * 2));
  const bodyLines = wrap(LEAD.body, bodyChars);
  for (const line of bodyLines) {
    cv.drawText(tx, y, line, 2, INK);
    y += 18;
  }
  y += 8;
  cv.drawText(tx, y, LEAD.source, 2, GREY);

  // ---- Four cards, 2 x 2 ---------------------------------------------------
  // Taller cards (208px) so each body gets up to 5 wrapped lines above the
  // source line; the grid starts at 458 to leave room for ticker + footer.
  const gridY = 458;
  const cardW = Math.floor((W - 2 * M - 16) / 2);
  const cardH = 208;
  const gap = 14;
  CARDS.forEach((card, i) => {
    const cx = M + (i % 2) * (cardW + gap);
    const cy = gridY + Math.floor(i / 2) * (cardH + gap);
    cv.fillRect(cx, cy, cardW, cardH, LIGHT);
    cv.rect(cx, cy, cardW, cardH, INK, 2);
    const px = cx + 14;
    const py = cy + 14;
    const pw = 110; // keeps the 18-char headline "Israel kills Hamas" inside kw
    const ph = 118;
    drawScene(cv, card.scene, px, py, pw, ph);
    const kx = px + pw + 14;
    const kw = cx + cardW - 14 - kx;
    cv.drawText(kx, cy + 16, card.kicker, 2, RED);
    let yy = cy + 40;
    for (const line of card.headline) {
      cv.drawText(kx, yy, line, 3, INK);
      yy += 27;
    }
    yy += 4;
    const chars = Math.floor(kw / (6 * 2));
    const lines = wrap(card.body, chars);
    for (const line of lines) {
      cv.drawText(kx, yy, line, 2, INK);
      yy += 17;
    }
    cv.drawText(cx + 14, cy + cardH - 24, card.source, 2, GREY);
    // Source line spans the full card width, on its own row; body must end above it.
    // Last body line bottom = yy - 17 + 14 = yy - 3; source row starts cy + cardH - 24.
    if (yy > cy + cardH - 21) throw new Error(`card ${i} body overflows into source line`);
  });

  // ---- Ticker: also today --------------------------------------------------
  // Grid ends at 458 + 2*208 + 14 = 888; ticker 900..996; footer at 1004.
  const tickY = 900;
  const tickH = 96;
  cv.fillRect(M, tickY, W - 2 * M, tickH, [238, 232, 216]);
  cv.rect(M, tickY, W - 2 * M, tickH, INK, 2);
  cv.drawText(M + 14, tickY + 8, "ALSO TODAY", 2, RED);
  let ty = tickY + 28;
  for (const item of TICKER) {
    const chars = Math.floor((W - 2 * M - 28) / (6 * 2));
    const lines = wrap("- " + item, chars);
    for (const line of lines) {
      cv.drawText(M + 14, ty, line, 2, INK);
      ty += 15;
    }
  }
  if (ty > tickY + tickH - 6) throw new Error("ticker overflows its box");

  // ---- Footer --------------------------------------------------------------
  // One line only: every story already names its source on the page.
  const foot = "All stories dated 6 December 2026 unless marked.  -  THE WORLD TODAY";
  cv.drawTextCentred(W / 2, 1004, foot, 2, GREY);
  return cv;
}

function main(): void {
  const cv = drawPage();
  const png = encodePng(cv.w, cv.h, cv.buf);
  if (png.length > 1048576) throw new Error(`PNG too large: ${png.length} bytes`);
  const outDir = "/output";
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "entry.png");
  fs.writeFileSync(outPath, png);
  console.log(`wrote ${outPath} ${cv.w}x${cv.h} ${png.length} bytes`);
}

main();

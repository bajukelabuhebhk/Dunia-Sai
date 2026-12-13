/*
 * Minimal zero-dependency offline QR Code SVG generator (ISO/IEC 18004, Byte Mode, ECC Level M, Versions 1–8).
 * Used by DUNIA S.A.I Classroom Mode (/app/) so teachers can project & print scannable QR codes 100% offline (Zero-PII).
 */
(function (global) {
  'use strict';

  // GF(256) log/antilog tables with primitive polynomial x^8 + x^4 + x^3 + x^2 + 1 (0x11D)
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  for (let i = 0, v = 1; i < 255; i++) {
    EXP[i] = v;
    LOG[v] = i;
    v = (v << 1) ^ (v & 0x80 ? 0x11d : 0);
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

  function gfMul(a, b) {
    return a && b ? EXP[LOG[a] + LOG[b]] : 0;
  }

  function rsGenerator(deg) {
    let poly = [1];
    for (let i = 0; i < deg; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsRemainder(data, ecLen) {
    const gen = rsGenerator(ecLen);
    const rem = new Uint8Array(ecLen);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ rem[0];
      for (let j = 0; j < ecLen - 1; j++) rem[j] = rem[j + 1];
      rem[ecLen - 1] = 0;
      if (factor) {
        for (let j = 0; j < ecLen; j++) rem[j] ^= gfMul(gen[j + 1], factor);
      }
    }
    return rem;
  }

  // ISO 18004 ECC Level M parameters for Versions 1..8:
  // [version, size, totalDataCodewords, ecPerBlock, blocksGroup1, dataPerBlock1, blocksGroup2, dataPerBlock2, alignCoords]
  const VERSIONS = [
    null,
    [1, 21, 16, 10, 1, 16, 0, 0, []],
    [2, 25, 28, 16, 1, 28, 0, 0, [6, 18]],
    [3, 29, 44, 26, 1, 44, 0, 0, [6, 22]],
    [4, 33, 64, 18, 2, 32, 0, 0, [6, 26]],
    [5, 37, 86, 24, 2, 43, 0, 0, [6, 30]],
    [6, 41, 108, 16, 4, 27, 0, 0, [6, 34]],
    [7, 45, 124, 18, 4, 31, 0, 0, [6, 22, 38]],
    [8, 49, 154, 22, 2, 38, 2, 39, [6, 24, 42]],
  ];

  // ISO 18004 Version 7 & 8 version info bits (18-bit BCH(18,6))
  const VERSION_INFO = { 7: 0x07c94, 8: 0x085bc };

  function toUtf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') return Array.from(new TextEncoder().encode(str));
    const s = unescape(encodeURIComponent(str));
    const out = [];
    for (let i = 0; i < s.length; i++) out.push(s.charCodeAt(i));
    return out;
  }

  function formatBits(mask) {
    // ECC Level M indicator = 00 (binary)
    const data = (0b00 << 3) | (mask & 7);
    let rem = data << 10;
    for (let i = 14; i >= 10; i--) {
      if ((rem >>> i) & 1) rem ^= 0x537 << (i - 10);
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  function makeMatrix(text) {
    const bytes = toUtf8Bytes(String(text || ''));
    let spec = null;
    for (let v = 1; v < VERSIONS.length; v++) {
      // Byte mode: 4-bit mode + 8-bit length + 8*bytes.length bits (all versions <= 9 use 8-bit char count)
      const capBytes = VERSIONS[v][2] - 2; // conservative check (4+8=12 bits -> max 2 bytes header)
      if (bytes.length <= capBytes) {
        // Exact bit check: 4 + 8 + bytes.length * 8 <= totalDataCodewords * 8
        if (12 + bytes.length * 8 <= VERSIONS[v][2] * 8) {
          spec = VERSIONS[v];
          break;
        }
      }
    }
    if (!spec) throw new Error('QR payload too long (max 152 bytes)');

    const [ver, size, totalData, ecLen, b1, d1, b2, d2, align] = spec;

    // 1. Build bit stream
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };
    pushBits(0b0100, 4); // Byte mode
    pushBits(bytes.length, 8);
    for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);
    const maxBits = totalData * 8;
    const term = Math.min(4, maxBits - bits.length);
    pushBits(0, term);
    while (bits.length % 8 !== 0) bits.push(0);
    const padBytes = [0xec, 0x11];
    let pIdx = 0;
    while (bits.length < maxBits) {
      pushBits(padBytes[pIdx & 1], 8);
      pIdx++;
    }

    const codewords = new Uint8Array(totalData);
    for (let i = 0; i < totalData; i++) {
      let b = 0;
      for (let k = 0; k < 8; k++) b = (b << 1) | bits[i * 8 + k];
      codewords[i] = b;
    }

    // 2. Split into RS blocks and interleave data + EC codewords
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (let i = 0; i < b1; i++) {
      const blk = codewords.subarray(offset, offset + d1);
      dataBlocks.push(blk);
      ecBlocks.push(rsRemainder(blk, ecLen));
      offset += d1;
    }
    for (let i = 0; i < b2; i++) {
      const blk = codewords.subarray(offset, offset + d2);
      dataBlocks.push(blk);
      ecBlocks.push(rsRemainder(blk, ecLen));
      offset += d2;
    }

    const finalBits = [];
    const maxDataBlock = Math.max(d1, d2);
    for (let i = 0; i < maxDataBlock; i++) {
      for (let j = 0; j < dataBlocks.length; j++) {
        if (i < dataBlocks[j].length) {
          const byte = dataBlocks[j][i];
          for (let k = 7; k >= 0; k--) finalBits.push((byte >>> k) & 1);
        }
      }
    }
    for (let i = 0; i < ecLen; i++) {
      for (let j = 0; j < ecBlocks.length; j++) {
        const byte = ecBlocks[j][i];
        for (let k = 7; k >= 0; k--) finalBits.push((byte >>> k) & 1);
      }
    }

    // 3. Place function patterns
    const mod = Array.from({ length: size }, () => new Uint8Array(size));
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));
    const setFunc = (r, c, dark) => {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        mod[r][c] = dark ? 1 : 0;
        isFunc[r][c] = 1;
      }
    };

    // Finder patterns + separators
    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr, c = c0 + dc;
          if (r < 0 || r >= size || c < 0 || c >= size) continue;
          const dark =
            (dr >= 0 && dr <= 6 && (dc === 0 || dc === 6)) ||
            (dc >= 0 && dc <= 6 && (dr === 0 || dr === 6)) ||
            (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4);
          setFunc(r, c, dark);
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      setFunc(6, i, i % 2 === 0);
      setFunc(i, 6, i % 2 === 0);
    }

    // Alignment patterns
    for (let i = 0; i < align.length; i++) {
      for (let j = 0; j < align.length; j++) {
        const r = align[i], c = align[j];
        if ((r === 6 && c === 6) || (r === 6 && c === size - 7) || (r === size - 7 && c === 6)) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
            setFunc(r + dr, c + dc, dark);
          }
        }
      }
    }

    // Reserve format info areas + dark module
    for (let i = 0; i <= 8; i++) {
      if (i !== 6) {
        setFunc(8, i, false);
        setFunc(i, 8, false);
      }
    }
    for (let i = 0; i < 8; i++) setFunc(8, size - 1 - i, false);
    for (let i = 0; i < 7; i++) setFunc(size - 1 - i, 8, false);
    setFunc(size - 8, 8, true); // Dark module

    // Version info for Version 7 & 8
    if (VERSION_INFO[ver]) {
      const vi = VERSION_INFO[ver];
      for (let i = 0; i < 18; i++) {
        const bit = ((vi >>> i) & 1) === 1;
        const a = Math.floor(i / 3);
        const b = size - 11 + (i % 3);
        setFunc(a, b, bit);
        setFunc(b, a, bit);
      }
    }

    // 4. Place data bits in standard 2-column upward/downward zigzag
    let bitIdx = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      const upward = ((right + 1) & 2) === 0;
      for (let step = 0; step < size; step++) {
        const r = upward ? size - 1 - step : step;
        for (let k = 0; k < 2; k++) {
          const c = right - k;
          if (!isFunc[r][c]) {
            mod[r][c] = bitIdx < finalBits.length ? finalBits[bitIdx++] : 0;
          }
        }
      }
    }

    // 5. Evaluate all 8 ISO masks and pick lowest penalty
    const maskFn = [
      (r, c) => (r + c) % 2 === 0,
      (r) => r % 2 === 0,
      (_, c) => c % 3 === 0,
      (r, c) => (r + c) % 3 === 0,
      (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
      (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
      (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
      (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
    ];

    function applyFormat(grid, m) {
      const fb = formatBits(m);
      for (let i = 0; i <= 5; i++) grid[8][i] = (fb >>> (14 - i)) & 1;
      grid[8][7] = (fb >>> 8) & 1;
      grid[8][8] = (fb >>> 7) & 1;
      grid[7][8] = (fb >>> 6) & 1;
      for (let i = 9; i < 15; i++) grid[14 - i][8] = (fb >>> (14 - i)) & 1;
      for (let i = 0; i < 8; i++) grid[8][size - 1 - i] = (fb >>> i) & 1;
      for (let i = 0; i < 7; i++) grid[size - 1 - i][8] = (fb >>> (14 - i)) & 1;
    }

    function penalty(grid) {
      let score = 0;
      for (let r = 0; r < size; r++) {
        let run = 1;
        for (let c = 1; c < size; c++) {
          if (grid[r][c] === grid[r][c - 1]) run++;
          else { if (run >= 5) score += 3 + (run - 5); run = 1; }
        }
        if (run >= 5) score += 3 + (run - 5);
      }
      for (let c = 0; c < size; c++) {
        let run = 1;
        for (let r = 1; r < size; r++) {
          if (grid[r][c] === grid[r - 1][c]) run++;
          else { if (run >= 5) score += 3 + (run - 5); run = 1; }
        }
        if (run >= 5) score += 3 + (run - 5);
      }
      for (let r = 0; r < size - 1; r++) {
        for (let c = 0; c < size - 1; c++) {
          const v = grid[r][c];
          if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) score += 3;
        }
      }
      let dark = 0;
      for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (grid[r][c]) dark++;
      const pct = Math.abs(Math.round((dark * 100) / (size * size)) - 50);
      score += Math.floor(pct / 5) * 10;
      return score;
    }

    let bestGrid = null;
    let bestScore = Infinity;
    for (let m = 0; m < 8; m++) {
      const g = mod.map((row, r) => {
        const copy = new Uint8Array(row);
        for (let c = 0; c < size; c++) {
          if (!isFunc[r][c] && maskFn[m](r, c)) copy[c] ^= 1;
        }
        return copy;
      });
      applyFormat(g, m);
      const s = penalty(g);
      if (s < bestScore) { bestScore = s; bestGrid = g; }
    }

    return { version: ver, size, modules: bestGrid };
  }

  function toSvg(text, opts) {
    const o = opts || {};
    const quiet = o.quiet != null ? o.quiet : 4;
    const fg = o.fg || '#0f172a';
    const bg = o.bg || '#ffffff';
    const qr = makeMatrix(text);
    const dim = qr.size + quiet * 2;
    let d = '';
    for (let r = 0; r < qr.size; r++) {
      for (let c = 0; c < qr.size; c++) {
        if (qr.modules[r][c]) d += `M${c + quiet},${r + quiet}h1v1h-1z`;
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" role="img" aria-label="Kod QR" shape-rendering="crispEdges"><rect width="${dim}" height="${dim}" fill="${bg}"/><path d="${d}" fill="${fg}"/></svg>`;
  }

  global.DSQR = { makeMatrix, toSvg };
})(typeof window !== 'undefined' ? window : globalThis);

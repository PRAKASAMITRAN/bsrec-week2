(() => {
  "use strict";

  // Pure-JS QR Code Encoder (ISO/IEC 18004, Byte mode, Error Correction M, Versions 1..10)
  // Zero external dependencies so UPI QR codes generate 100% offline in flight mode.

  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (() => {
    let x = 1;
    for (let i = 0; i < 255; i += 1) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i += 1) {
      GF_EXP[i] = GF_EXP[i - 255];
    }
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(ecCount) {
    let poly = [1];
    for (let i = 0; i < ecCount; i += 1) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = GF_EXP[i];
      for (let j = 0; j < poly.length; j += 1) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsComputeRemainder(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const res = new Uint8Array(data.length + ecCount);
    res.set(data, 0);
    for (let i = 0; i < data.length; i += 1) {
      const coef = res[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j += 1) {
          res[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  // Version specs for EC Level M: [totalDataCodewords, ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data, alignCenters]
  const VERSION_M = [
    null,
    [16, 10, 1, 16, 0, 0, []],
    [28, 16, 1, 28, 0, 0, [6, 18]],
    [44, 26, 1, 44, 0, 0, [6, 22]],
    [64, 18, 2, 32, 0, 0, [6, 26]],
    [86, 24, 2, 43, 0, 0, [6, 30]],
    [108, 16, 4, 27, 0, 0, [6, 34]],
    [124, 18, 4, 31, 0, 0, [6, 22, 38]],
    [154, 22, 2, 38, 2, 39, [6, 24, 42]],
    [182, 22, 3, 36, 2, 37, [6, 26, 46]],
    [216, 26, 4, 43, 1, 44, [6, 28, 50]]
  ];

  // Format strings for EC Level M (00) + mask 0..7, pre-masked with 0x5412 (15 bits)
  const FORMAT_M = [
    0x5412, 0x5125, 0x5e7c, 0x5b4b,
    0x45f9, 0x40ce, 0x4f97, 0x4aa0
  ];

  // Version info 18-bit BCH codes for versions 7..10
  const VERSION_INFO = {
    7: 0x07c94,
    8: 0x085bc,
    9: 0x09a99,
    10: 0x0a4d3
  };

  function encodeUtf8Bytes(str) {
    if (typeof TextEncoder !== "undefined") {
      return Array.from(new TextEncoder().encode(str));
    }
    const bytes = [];
    const encoded = unescape(encodeURIComponent(str));
    for (let i = 0; i < encoded.length; i += 1) {
      bytes.push(encoded.charCodeAt(i));
    }
    return bytes;
  }

  function pickVersion(byteLen) {
    for (let v = 1; v <= 10; v += 1) {
      const cap = VERSION_M[v][0];
      const headerBits = v < 10 ? 4 + 8 : 4 + 16;
      const neededBytes = Math.ceil((headerBits + byteLen * 8) / 8);
      if (neededBytes <= cap) return v;
    }
    throw new Error("UPI payload too long for QR Version 1-10.");
  }

  function buildDataCodewords(bytes, version) {
    const [totalData] = VERSION_M[version];
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i -= 1) {
        bits.push((val >>> i) & 1);
      }
    };

    // Byte mode indicator (0100) + character count
    pushBits(0b0100, 4);
    pushBits(bytes.length, version < 10 ? 8 : 16);
    for (const b of bytes) pushBits(b, 8);

    const maxBits = totalData * 8;
    const termLen = Math.min(4, maxBits - bits.length);
    for (let i = 0; i < termLen; i += 1) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const codewords = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let j = 0; j < 8; j += 1) byte = (byte << 1) | bits[i + j];
      codewords.push(byte);
    }

    const pads = [0xec, 0x11];
    let padIdx = 0;
    while (codewords.length < totalData) {
      codewords.push(pads[padIdx % 2]);
      padIdx += 1;
    }
    return codewords;
  }

  function interleaveBlocks(dataCodewords, version) {
    const [, ecPerBlock, g1Count, g1Size, g2Count, g2Size] = VERSION_M[version];
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;

    for (let i = 0; i < g1Count; i += 1) {
      const slice = dataCodewords.slice(offset, offset + g1Size);
      offset += g1Size;
      dataBlocks.push(slice);
      ecBlocks.push(Array.from(rsComputeRemainder(slice, ecPerBlock)));
    }
    for (let i = 0; i < g2Count; i += 1) {
      const slice = dataCodewords.slice(offset, offset + g2Size);
      offset += g2Size;
      dataBlocks.push(slice);
      ecBlocks.push(Array.from(rsComputeRemainder(slice, ecPerBlock)));
    }

    const finalBits = [];
    const pushByte = (b) => {
      for (let i = 7; i >= 0; i -= 1) finalBits.push((b >>> i) & 1);
    };

    const maxDataLen = Math.max(g1Size, g2Size);
    for (let col = 0; col < maxDataLen; col += 1) {
      for (const blk of dataBlocks) {
        if (col < blk.length) pushByte(blk[col]);
      }
    }
    for (let col = 0; col < ecPerBlock; col += 1) {
      for (const blk of ecBlocks) {
        pushByte(blk[col]);
      }
    }
    return finalBits;
  }

  function createEmptyMatrix(size) {
    const grid = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
    const reserved = Array.from({ length: size }, () => new Uint8Array(size));
    return { grid, reserved, size };
  }

  function placeFinder(mat, row, col) {
    for (let r = -1; r <= 7; r += 1) {
      for (let c = -1; c <= 7; c += 1) {
        const rr = row + r;
        const cc = col + c;
        if (rr < 0 || rr >= mat.size || cc < 0 || cc >= mat.size) continue;
        const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        mat.grid[rr][cc] = inOuter && (isBorder || isCenter) ? 1 : 0;
        mat.reserved[rr][cc] = 1;
      }
    }
  }

  function placeAlignment(mat, row, col) {
    for (let r = -2; r <= 2; r += 1) {
      for (let c = -2; c <= 2; c += 1) {
        const isDark = Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0);
        mat.grid[row + r][col + c] = isDark ? 1 : 0;
        mat.reserved[row + r][col + c] = 1;
      }
    }
  }

  function placeFunctionPatterns(mat, version) {
    const size = mat.size;
    placeFinder(mat, 0, 0);
    placeFinder(mat, 0, size - 7);
    placeFinder(mat, size - 7, 0);

    // Timing patterns
    for (let i = 8; i < size - 8; i += 1) {
      const bit = i % 2 === 0 ? 1 : 0;
      mat.grid[6][i] = bit;
      mat.reserved[6][i] = 1;
      mat.grid[i][6] = bit;
      mat.reserved[i][6] = 1;
    }

    // Alignment patterns
    const centers = VERSION_M[version][6];
    for (const r of centers) {
      for (const c of centers) {
        if (mat.reserved[r][c]) continue;
        placeAlignment(mat, r, c);
      }
    }

    // Dark module
    mat.grid[size - 8][8] = 1;
    mat.reserved[size - 8][8] = 1;

    // Reserve format info areas
    for (let i = 0; i < 9; i += 1) {
      if (i !== 6) {
        mat.reserved[8][i] = 1;
        mat.reserved[i][8] = 1;
      }
    }
    for (let i = 0; i < 8; i += 1) {
      mat.reserved[8][size - 1 - i] = 1;
      mat.reserved[size - 1 - i][8] = 1;
    }

    // Version info for >= 7
    if (version >= 7) {
      const vBits = VERSION_INFO[version];
      for (let i = 0; i < 18; i += 1) {
        const bit = (vBits >>> i) & 1;
        const r = Math.floor(i / 3);
        const c = size - 11 + (i % 3);
        mat.grid[r][c] = bit;
        mat.reserved[r][c] = 1;
        mat.grid[c][r] = bit;
        mat.reserved[c][r] = 1;
      }
    }
  }

  function placeDataBits(mat, dataBits) {
    const size = mat.size;
    let bitIdx = 0;
    let upward = true;

    for (let col = size - 1; col > 0; col -= 2) {
      if (col === 6) col -= 1;
      for (let i = 0; i < size; i += 1) {
        const row = upward ? size - 1 - i : i;
        for (let dx = 0; dx < 2; dx += 1) {
          const c = col - dx;
          if (mat.reserved[row][c]) continue;
          mat.grid[row][c] = bitIdx < dataBits.length ? dataBits[bitIdx] : 0;
          bitIdx += 1;
        }
      }
      upward = !upward;
    }
  }

  function maskCondition(mask, r, c) {
    switch (mask) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function writeFormatInfo(mat, mask) {
    const size = mat.size;
    const fmt = FORMAT_M[mask];
    for (let i = 0; i < 15; i += 1) {
      const bit = (fmt >>> i) & 1;
      // Vertical strip
      if (i < 6) mat.grid[i][8] = bit;
      else if (i < 8) mat.grid[i + 1][8] = bit;
      else mat.grid[size - 15 + i][8] = bit;

      // Horizontal strip
      if (i < 8) mat.grid[8][size - 1 - i] = bit;
      else if (i < 9) mat.grid[8][7] = bit;
      else mat.grid[8][14 - i] = bit;
    }
  }

  function penaltyScore(grid) {
    const n = grid.length;
    let penalty = 0;

    // Rule 1: 5+ consecutive same color in row/col
    for (let r = 0; r < n; r += 1) {
      let run = 1;
      for (let c = 1; c < n; c += 1) {
        if (grid[r][c] === grid[r][c - 1]) {
          run += 1;
          if (run === 5) penalty += 3;
          else if (run > 5) penalty += 1;
        } else {
          run = 1;
        }
      }
    }
    for (let c = 0; c < n; c += 1) {
      let run = 1;
      for (let r = 1; r < n; r += 1) {
        if (grid[r][c] === grid[r - 1][c]) {
          run += 1;
          if (run === 5) penalty += 3;
          else if (run > 5) penalty += 1;
        } else {
          run = 1;
        }
      }
    }

    // Rule 2: 2x2 blocks
    for (let r = 0; r < n - 1; r += 1) {
      for (let c = 0; c < n - 1; c += 1) {
        const v = grid[r][c];
        if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) {
          penalty += 3;
        }
      }
    }

    // Rule 3: 1:1:3:1:1 finder-like pattern
    const matchFinder = (arr) => {
      let count = 0;
      for (let i = 0; i <= arr.length - 11; i += 1) {
        const p1 = arr[i] === 1 && arr[i + 1] === 0 && arr[i + 2] === 1 && arr[i + 3] === 1 && arr[i + 4] === 1 &&
                   arr[i + 5] === 0 && arr[i + 6] === 1 && arr[i + 7] === 0 && arr[i + 8] === 0 && arr[i + 9] === 0 && arr[i + 10] === 0;
        const p2 = arr[i] === 0 && arr[i + 1] === 0 && arr[i + 2] === 0 && arr[i + 3] === 0 && arr[i + 4] === 1 &&
                   arr[i + 5] === 0 && arr[i + 6] === 1 && arr[i + 7] === 1 && arr[i + 8] === 1 && arr[i + 9] === 0 && arr[i + 10] === 1;
        if (p1 || p2) count += 1;
      }
      return count * 40;
    };
    for (let r = 0; r < n; r += 1) penalty += matchFinder(grid[r]);
    for (let c = 0; c < n; c += 1) {
      const colArr = [];
      for (let r = 0; r < n; r += 1) colArr.push(grid[r][c]);
      penalty += matchFinder(colArr);
    }

    // Rule 4: dark ratio
    let dark = 0;
    for (let r = 0; r < n; r += 1) {
      for (let c = 0; c < n; c += 1) dark += grid[r][c];
    }
    const pct = (dark * 100) / (n * n);
    const prev5 = Math.abs(Math.floor(pct / 5) * 5 - 50) / 5;
    const next5 = Math.abs(Math.ceil(pct / 5) * 5 - 50) / 5;
    penalty += Math.min(prev5, next5) * 10;

    return penalty;
  }

  function generateQrMatrix(text) {
    const bytes = encodeUtf8Bytes(text);
    const version = pickVersion(bytes.length);
    const size = version * 4 + 17;
    const dataCodewords = buildDataCodewords(bytes, version);
    const dataBits = interleaveBlocks(dataCodewords, version);

    const base = createEmptyMatrix(size);
    placeFunctionPatterns(base, version);
    placeDataBits(base, dataBits);

    let bestMask = 0;
    let bestScore = Infinity;
    let bestGrid = null;

    for (let mask = 0; mask < 8; mask += 1) {
      const candidate = {
        size,
        reserved: base.reserved,
        grid: base.grid.map((row) => new Int8Array(row))
      };
      for (let r = 0; r < size; r += 1) {
        for (let c = 0; c < size; c += 1) {
          if (!candidate.reserved[r][c] && maskCondition(mask, r, c)) {
            candidate.grid[r][c] ^= 1;
          }
        }
      }
      writeFormatInfo(candidate, mask);
      const score = penaltyScore(candidate.grid);
      if (score < bestScore) {
        bestScore = score;
        bestMask = mask;
        bestGrid = candidate.grid;
      }
    }

    return {
      version,
      size,
      mask: bestMask,
      modules: bestGrid.map((row) => Array.from(row))
    };
  }

  function drawQrToCanvas(canvas, text, pxSize = 220, marginModules = 3) {
    const qr = generateQrMatrix(text);
    const totalModules = qr.size + marginModules * 2;
    const scale = Math.max(2, Math.floor(pxSize / totalModules));
    const finalSize = totalModules * scale;

    canvas.width = finalSize;
    canvas.height = finalSize;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, finalSize, finalSize);
    ctx.fillStyle = "#111827";

    for (let r = 0; r < qr.size; r += 1) {
      for (let c = 0; c < qr.size; c += 1) {
        if (qr.modules[r][c] === 1) {
          ctx.fillRect((c + marginModules) * scale, (r + marginModules) * scale, scale, scale);
        }
      }
    }
    return qr;
  }

  const api = { generateQrMatrix, drawQrToCanvas };
  if (typeof window !== "undefined") window.OfflineQR = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();

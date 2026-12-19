(() => {
  const QR_ROWS = [
    "11111110011001000111001111111",
    "10000010001011110100001000001",
    "10111010111000001011001011101",
    "10111010111101110100101011101",
    "10111010101111001011101011101",
    "10000010110100010100101000001",
    "11111110101010101010101111111",
    "00000000100100011000000000000",
    "10111110001101111100001111100",
    "01010100011010101111111110001",
    "10110111010100111010011110000",
    "01100100010100000001001011010",
    "11001110100001110100100001100",
    "00000000010011001001101110001",
    "00000010000010111000110011100",
    "11100001101100101010101100010",
    "01010111111101100101000001100",
    "11001101000101000111011110101",
    "10010010000100111010111110100",
    "10110101100000001010010110010",
    "10001111001110000100111110111",
    "00000000111101001000100011111",
    "11111110001101111001101011100",
    "10000010111101010001100010000",
    "10111010111110100100111110111",
    "10111010101011001010100101111",
    "10111010101010010111111111110",
    "10000010011011101010110011010",
    "11111110111010000111000110100",
  ];

  const ALL_SKILLS = [
    "Logic & Circuit Solving",
    "AES-256 Cryptography",
    "Image Steganography",
    "Source Recon & OSINT",
  ];

  function createCanvas(stats) {
    const cleared =
      typeof stats.stagesCleared === "number" ? stats.stagesCleared : 4;
    const w = 840;
    const h = 460;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    if (!ctx) return c;

    ctx.fillStyle = "#04070d";
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 28) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const grad = ctx.createRadialGradient(w * 0.8, 70, 10, w * 0.8, 70, 320);
    grad.addColorStop(0, "rgba(56, 189, 248, 0.22)");
    grad.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, w - 40, h - 40);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "600 14px 'JetBrains Mono', Consolas, monospace";
    ctx.fillText(
      cleared >= 4
        ? ">_ OPERATION: CIPHER BREACH // MISSION COMPLETE"
        : ">_ OPERATION: CIPHER BREACH // CHALLENGER CARD",
      48,
      64
    );

    ctx.fillStyle = "#e6f1ff";
    ctx.font = "700 32px Inter, 'Segoe UI', sans-serif";
    ctx.fillText(`Thank you for playing, ${stats.name}!`, 48, 114, w - 96);

    ctx.fillStyle = "#8fa8c8";
    ctx.font = "400 16px Inter, 'Segoe UI', sans-serif";
    ctx.fillText(
      cleared >= 4
        ? "You cracked all 4 stages of the CTF challenge."
        : `You cleared ${cleared} of 4 stages in the CTF challenge.`,
      48,
      146,
      w - 96
    );

    const statItems = [
      { label: "STAGES CLEARED", value: `${cleared} / 4` },
      { label: "CIRCUIT MOVES", value: String(stats.moves) },
      { label: "TIME", value: stats.time },
      { label: "DATE", value: stats.date },
    ];
    const boxW = 172;
    const boxH = 74;
    const startX = 48;
    const boxY = 180;
    statItems.forEach((item, idx) => {
      const bx = startX + idx * (boxW + 18);
      ctx.fillStyle = "rgba(16, 29, 54, 0.88)";
      ctx.fillRect(bx, boxY, boxW, boxH);
      ctx.strokeStyle = "#1a2d4d";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, boxY, boxW, boxH);

      ctx.fillStyle = "#8fa8c8";
      ctx.font = "600 11px 'JetBrains Mono', Consolas, monospace";
      ctx.fillText(item.label, bx + 14, boxY + 26);

      ctx.fillStyle = "#e6f1ff";
      ctx.font = "700 20px 'JetBrains Mono', Consolas, monospace";
      ctx.fillText(item.value, bx + 14, boxY + 56);
    });

    ctx.fillStyle = "#38bdf8";
    ctx.font = "600 13px 'JetBrains Mono', Consolas, monospace";
    ctx.fillText("SKILLS DEMONSTRATED", 48, 296);

    const skills =
      cleared > 0 ? ALL_SKILLS.slice(0, cleared) : ["CTF Explorer"];
    let sx = 48;
    let sy = 316;
    ctx.font = "500 14px Inter, 'Segoe UI', sans-serif";
    skills.forEach((skill) => {
      const pillW = ctx.measureText(skill).width + 28;
      if (sx + pillW > w - 48) {
        sx = 48;
        sy += 44;
      }
      ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
      ctx.fillRect(sx, sy, pillW, 34);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
      ctx.lineWidth = 1;
      ctx.strokeRect(sx, sy, pillW, 34);

      ctx.fillStyle = "#7dd3fc";
      ctx.fillText(skill, sx + 14, sy + 22);
      sx += pillW + 12;
    });

    const qrCell = 3.2;
    const qrQuiet = 8;
    const qrSize = QR_ROWS.length * qrCell + qrQuiet * 2;
    const qrX = w - 48 - qrSize;
    const qrY = 286;

    ctx.fillStyle = "#e6f1ff";
    ctx.fillRect(qrX, qrY, qrSize, qrSize);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(qrX, qrY, qrSize, qrSize);

    ctx.fillStyle = "#04070d";
    for (let r = 0; r < QR_ROWS.length; r++) {
      for (let col = 0; col < QR_ROWS[r].length; col++) {
        if (QR_ROWS[r][col] === "1") {
          ctx.fillRect(
            qrX + qrQuiet + col * qrCell,
            qrY + qrQuiet + r * qrCell,
            qrCell,
            qrCell
          );
        }
      }
    }

    ctx.fillStyle = "#8fa8c8";
    ctx.font = "500 11px 'JetBrains Mono', Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText("SCAN TO PLAY", qrX + qrSize / 2, qrY + qrSize + 15);
    ctx.textAlign = "left";

    ctx.fillStyle = "#8fa8c8";
    ctx.font = "500 13px 'JetBrains Mono', Consolas, monospace";
    ctx.fillText("© 2026 D.rar · Verified Completion Card", 48, h - 42);

    return c;
  }

  function getFilename(name) {
    const safeName =
      name.replace(/[^a-z0-9_-]+/gi, "_").replace(/^_+|_+$/g, "") || "player";
    return `D_rar_CTF_ThankYou_${safeName}.png`;
  }

  function renderToDataUrl(stats) {
    const canvas = createCanvas(stats);
    return {
      canvas,
      dataUrl: canvas.toDataURL("image/png"),
      filename: getFilename(stats.name),
    };
  }

  function download(stats) {
    const { dataUrl, filename } = renderToDataUrl(stats);
    const link = document.createElement("a");
    link.download = filename;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  const BLOCKED_HASHES = new Set([
    "e6774d4a", "a856eb33", "91b887d3", "92a4ff90", "81602170", "6537d094",
    "d7337605", "d95c3b1f", "7c9ae63f", "b99bf986", "6cd5e87b", "91e43548",
    "a66d6ad5", "84f60e52", "cca4340f", "a01b13e7", "06ca5a98", "d22719e7",
    "ba947f33", "54882378", "98bd2385", "7db12728", "e90a4473", "8519f92b",
    "ed561f98", "a4705559", "d9eb56dd", "955b3ec5", "b1f8089d", "948002a1",
    "dc08ae09", "1414e96a", "f6a4b84e", "36c9c3b0", "883eef41", "b90aa4f5",
    "312d9805", "a38c0fc5", "adf89f41", "7e8dde33", "e00925c8", "eb4fbc6d",
    "177c8489", "b312c8d3", "c50f4599", "23d82baf", "6a1ec5ee",
  ]);

  function fnv1a(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(16).padStart(8, "0");
  }

  function normalizeForFilter(text, collapseRepeats) {
    const leet = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", "$": "s" };
    const mapped = text
      .toLowerCase()
      .replace(/[013457@$]/g, (ch) => leet[ch] || ch);
    return collapseRepeats ? mapped.replace(/(.)\1{2,}/g, "$1$1") : mapped;
  }

  function validatePlayerName(raw) {
    const trimmed = String(raw || "").trim();
    if (trimmed.length < 2 || trimmed.length > 40) {
      return { ok: false, reason: "Name must be 2 to 40 characters." };
    }
    if (!/^[a-zA-Z0-9 ._-]+$/.test(trimmed) || !/[a-zA-Z0-9]{2,}/.test(trimmed.replace(/[ ._-]/g, ""))) {
      return {
        ok: false,
        reason: "Use only letters, numbers, spaces, dots, underscores, or hyphens.",
      };
    }

    const variants = [
      normalizeForFilter(trimmed, false),
      normalizeForFilter(trimmed, true),
    ];

    for (const variant of variants) {
      const words = variant.split(/[\s._-]+/).filter(Boolean);
      const compact = variant.replace(/[\s._-]+/g, "");
      if (words.some((w) => BLOCKED_HASHES.has(fnv1a(w))) || BLOCKED_HASHES.has(fnv1a(compact))) {
        return {
          ok: false,
          reason: "Please choose an appropriate name or handle.",
        };
      }
    }

    return { ok: true, value: trimmed };
  }

  window.CTFCard = {
    renderToDataUrl,
    download,
    getFilename,
    validatePlayerName,
  };
})();

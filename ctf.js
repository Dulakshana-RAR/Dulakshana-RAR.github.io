(() => {
  const STAGE_2_HASH =
    "39d1bfefece2a29f47cbf475374389c8997a46863b71000e69c507fe47ade661";
  const FINAL_FLAG_HASH =
    "8ef889cd6e82f77d03e9e95ab85ee2c7874cbc90dfa0aaf732c5fde685551abd";
  const STAGE_4_HASHES = new Set([
    "2b61a6a337055771afe0f03621f10897cfced6a0cf75172112017fa13909f08a",
    "8b39ed188dbfe8dc4ae80567aea7e1f18d05845a2d6217492a57583316a194d6",
    "cbed13784d6078df2fecac3925b4a1787f1d2da16d3ef166722637372f25163a",
    "c5029947b5cc62982cccf7d5f3230edc791b872a6b33ec10e978e9c28590fa62",
    "c4830c98308ea51eca596e4bfc96e951fbdbe8092db87abe4d8ed0337231a1a3",
  ]);
  const LOCAL_WINNERS_KEY = "ctf_local_winners";

  async function sha256Hex(value) {
    const data = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  const progressBadge = document.getElementById("ctf-progress-badge");
  const stepIndicators = [
    document.getElementById("step-ind-1"),
    document.getElementById("step-ind-2"),
    document.getElementById("step-ind-3"),
    document.getElementById("step-ind-4"),
  ];

  // Hint toggles
  document.querySelectorAll("[data-hint-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.hintTarget);
      if (target) {
        target.hidden = !target.hidden;
      }
    });
  });

  function setStepState(activeStage) {
    if (progressBadge) {
      progressBadge.textContent =
        activeStage > 4 ? "4 / 4 Solved" : `Stage ${activeStage} / 4`;
    }
    stepIndicators.forEach((el, idx) => {
      if (!el) return;
      const stepNum = idx + 1;
      el.classList.toggle("is-done", stepNum < activeStage);
      el.classList.toggle("is-active", stepNum === activeStage);
    });
  }

  // --- Player Check-In ---
  const playerForm = document.getElementById("player-form");
  const playerInput = document.getElementById("player-name-input");
  const playerStartBtn = document.getElementById("player-start-btn");
  const playerStatusSub = document.getElementById("player-status-sub");
  const playerStatusBadge = document.getElementById("player-status-badge");

  let playerName = "";
  let stage1Unlocked = false;
  let challengeStartMs = 0;

  if (playerForm) {
    playerForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const entered = playerInput.value.trim();
      if (!entered) return;
      playerName = entered;
      challengeStartMs = Date.now();
      playerInput.disabled = true;
      playerStartBtn.disabled = true;
      playerStatusSub.textContent = `Challenger: ${playerName}`;
      playerStatusBadge.textContent = "Playing";
      playerStatusBadge.classList.add("active-badge");
      unlockStage1();
    });
  }

  // --- Stage 1 (Icebreaker): 4x4 Binary Circuit Grid ---
  const stage1Card = document.getElementById("stage-1");
  const gridEl = document.getElementById("circuit-grid");
  const nodesOnlineEl = document.getElementById("nodes-online");
  const movesEl = document.getElementById("circuit-moves");
  const resetBtn = document.getElementById("circuit-reset");
  const stage1Status = document.getElementById("stage-1-status");
  const stage1Feedback = document.getElementById("stage-1-feedback");

  let gridState = Array(16).fill(true);
  let moves = 0;
  let stage1Solved = false;

  function unlockStage1() {
    stage1Unlocked = true;
    if (stage1Card) stage1Card.classList.remove("is-locked");
    if (stage1Status) stage1Status.textContent = "Active";
    if (resetBtn) resetBtn.disabled = false;
    renderGrid();
    if (stage1Card) {
      stage1Card.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  function applyToggle(arr, index) {
    const row = Math.floor(index / 4);
    const col = index % 4;
    const targets = [index];
    if (row > 0) targets.push(index - 4);
    if (row < 3) targets.push(index + 4);
    if (col > 0) targets.push(index - 1);
    if (col < 3) targets.push(index + 1);
    targets.forEach((idx) => {
      arr[idx] = !arr[idx];
    });
  }

  function initGridState() {
    gridState = Array(16).fill(true);
    // Guaranteed 3-move solvable scramble (0, 6, 13)
    [0, 6, 13].forEach((idx) => applyToggle(gridState, idx));
    moves = 0;
    renderGrid();
  }

  function renderGrid() {
    if (!gridEl) return;
    gridEl.innerHTML = "";
    let onlineCount = 0;

    gridState.forEach((isOn, idx) => {
      if (isOn) onlineCount += 1;
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "circuit-node" + (isOn ? " is-on" : "");
      cell.setAttribute("aria-pressed", String(isOn));
      const row = Math.floor(idx / 4) + 1;
      const col = (idx % 4) + 1;
      cell.setAttribute(
        "aria-label",
        `Row ${row} Column ${col}: ${isOn ? "Online" : "Offline"}`
      );
      cell.textContent = isOn ? "1" : "0";
      cell.disabled = !stage1Unlocked || stage1Solved;
      cell.addEventListener("click", () => handleNodeClick(idx));
      gridEl.appendChild(cell);
    });

    if (nodesOnlineEl) nodesOnlineEl.textContent = `${onlineCount} / 16`;
    if (movesEl) movesEl.textContent = String(moves);
  }

  function handleNodeClick(idx) {
    if (!stage1Unlocked || stage1Solved) return;
    applyToggle(gridState, idx);
    moves += 1;
    renderGrid();

    if (gridState.every(Boolean)) {
      stage1Solved = true;
      stage1Status.textContent = "Solved";
      stage1Status.classList.add("active-badge");
      if (resetBtn) resetBtn.disabled = true;
      stage1Feedback.textContent =
        "Circuit aligned! Stage 2 (D_encrypter) is now unlocked.";
      stage1Feedback.dataset.state = "success";
      renderGrid();
      unlockStage2();
    }
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      if (stage1Unlocked && !stage1Solved) {
        initGridState();
      }
    });
  }

  initGridState();

  // --- Stage 2: D_encrypter ---
  const stage2Card = document.getElementById("stage-2");
  const stage2Status = document.getElementById("stage-2-status");
  const stage2Form = document.getElementById("stage-2-form");
  const stage2Input = document.getElementById("stage-2-input");
  const stage2SubmitBtn = document.getElementById("stage-2-submit-btn");
  const stage2Feedback = document.getElementById("stage-2-feedback");
  const copyCipherBtn = document.getElementById("copy-cipher-btn");
  const stage2CipherEl = document.getElementById("stage-2-cipher");

  if (copyCipherBtn && stage2CipherEl) {
    copyCipherBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(stage2CipherEl.textContent.trim());
        const label = copyCipherBtn.querySelector(".copy-label");
        if (label) {
          label.textContent = "Copied!";
          setTimeout(() => {
            label.textContent = "Copy";
          }, 1500);
        }
      } catch (_) {}
    });
  }

  function unlockStage2() {
    stage2Card.classList.remove("is-locked");
    stage2Status.textContent = "Active";
    stage2Input.disabled = false;
    stage2SubmitBtn.disabled = false;
    setStepState(2);
    stage2Card.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  if (stage2Form) {
    stage2Form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const guess = stage2Input.value.trim().toUpperCase();
      const digest = await sha256Hex(guess);
      if (digest === STAGE_2_HASH) {
        stage2Feedback.textContent =
          "Verified! Stage 3 (ImageCypher) is now unlocked.";
        stage2Feedback.dataset.state = "success";
        stage2Status.textContent = "Solved";
        stage2Status.classList.add("active-badge");
        stage2Input.disabled = true;
        stage2SubmitBtn.disabled = true;
        unlockStage3();
      } else {
        stage2Feedback.textContent =
          "Incorrect plaintext. Decrypt the ciphertext using D_encrypter.";
        stage2Feedback.dataset.state = "error";
      }
    });
  }

  // --- Stage 3: ImageCypher ---
  const stage3Card = document.getElementById("stage-3");
  const stage3Status = document.getElementById("stage-3-status");
  const downloadBtn = document.getElementById("download-payload-btn");
  const flagForm = document.getElementById("stage-3-flag-form");
  const flagInput = document.getElementById("stage-3-flag");
  const submitFlagBtn = document.getElementById("stage-3-submit-btn");
  const stage3Feedback = document.getElementById("stage-3-feedback");
  const victoryCard = document.getElementById("ctf-victory");
  const victoryFlagDisplay = document.getElementById("victory-flag-display");
  const victoryMessage = document.getElementById("victory-message");
  const claimWinnerLink = document.getElementById("claim-winner-link");
  const playAgainBtn = document.getElementById("ctf-play-again");

  function unlockStage3() {
    stage3Card.classList.remove("is-locked");
    stage3Status.textContent = "Active";
    if (downloadBtn) {
      downloadBtn.classList.remove("is-disabled");
      downloadBtn.removeAttribute("aria-disabled");
    }
    flagInput.disabled = false;
    submitFlagBtn.disabled = false;
    setStepState(3);
    stage3Card.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  let capturedFlagText = "";

  if (flagForm) {
    flagForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const guess = flagInput.value.trim().toUpperCase();
      const digest = await sha256Hex(guess);
      if (digest === FINAL_FLAG_HASH) {
        capturedFlagText = guess;
        stage3Status.textContent = "Solved";
        stage3Status.classList.add("active-badge");
        stage3Feedback.textContent =
          "Flag verified! Stage 4 is now unlocked.";
        stage3Feedback.dataset.state = "success";
        flagInput.disabled = true;
        submitFlagBtn.disabled = true;
        unlockStage4();
      } else {
        stage3Feedback.textContent =
          "Incorrect flag. Decode ctf_payload.png using ImageCypher.";
        stage3Feedback.dataset.state = "error";
      }
    });
  }

  // --- Stage 4: Satellite OSINT ---
  const stage4Card = document.getElementById("stage-4");
  const stage4Status = document.getElementById("stage-4-status");
  const stage4Form = document.getElementById("stage-4-form");
  const stage4Input = document.getElementById("stage-4-input");
  const stage4SubmitBtn = document.getElementById("stage-4-submit-btn");
  const stage4Feedback = document.getElementById("stage-4-feedback");
  const downloadCardBtn = document.getElementById("download-card-btn");

  let lastCardStats = null;

  function formatDuration(totalSec) {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function downloadThankYouCard(stats) {
    const w = 840;
    const h = 460;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    // Background
    ctx.fillStyle = "#04070d";
    ctx.fillRect(0, 0, w, h);

    // Subtle grid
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

    // Ambient glow
    const grad = ctx.createRadialGradient(w * 0.8, 70, 10, w * 0.8, 70, 320);
    grad.addColorStop(0, "rgba(56, 189, 248, 0.22)");
    grad.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Outer frame
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, w - 40, h - 40);

    // Eyebrow
    ctx.fillStyle = "#38bdf8";
    ctx.font = "600 14px 'JetBrains Mono', Consolas, monospace";
    ctx.fillText(">_ OPERATION: IMAGECYPHER // MISSION COMPLETE", 48, 64);

    // Thank you heading
    ctx.fillStyle = "#e6f1ff";
    ctx.font = "700 32px Inter, 'Segoe UI', sans-serif";
    ctx.fillText(`Thank you for playing, ${stats.name}!`, 48, 114, w - 96);

    ctx.fillStyle = "#8fa8c8";
    ctx.font = "400 16px Inter, 'Segoe UI', sans-serif";
    ctx.fillText(
      "You cracked all 4 stages of the CTF challenge.",
      48,
      146,
      w - 96
    );

    // Stats boxes
    const statItems = [
      { label: "STAGES CLEARED", value: "4 / 4" },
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

    // Skills section
    ctx.fillStyle = "#38bdf8";
    ctx.font = "600 13px 'JetBrains Mono', Consolas, monospace";
    ctx.fillText("SKILLS DEMONSTRATED", 48, 296);

    const skills = [
      "Logic & Circuit Solving",
      "AES-256 Cryptography",
      "Image Steganography",
      "Source Recon & OSINT",
    ];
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

    // QR Code to https://dulakshana-rar.github.io/ctf.html (29x29 modules)
    const qrRows = [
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
    const qrCell = 3.2;
    const qrQuiet = 8;
    const qrSize = qrRows.length * qrCell + qrQuiet * 2;
    const qrX = w - 48 - qrSize;
    const qrY = 286;

    ctx.fillStyle = "#e6f1ff";
    ctx.fillRect(qrX, qrY, qrSize, qrSize);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(qrX, qrY, qrSize, qrSize);

    ctx.fillStyle = "#04070d";
    for (let r = 0; r < qrRows.length; r++) {
      for (let col = 0; col < qrRows[r].length; col++) {
        if (qrRows[r][col] === "1") {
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

    // Footer signature
    ctx.fillStyle = "#8fa8c8";
    ctx.font = "500 13px 'JetBrains Mono', Consolas, monospace";
    ctx.fillText("© 2026 D.rar · Verified Completion Card", 48, h - 42);

    const safeName =
      stats.name.replace(/[^a-z0-9_-]+/gi, "_").replace(/^_+|_+$/g, "") ||
      "player";
    const link = document.createElement("a");
    link.download = `D_rar_CTF_ThankYou_${safeName}.png`;
    link.href = c.toDataURL("image/png");
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  if (downloadCardBtn) {
    downloadCardBtn.addEventListener("click", () => {
      if (lastCardStats) {
        downloadThankYouCard(lastCardStats);
      }
    });
  }

  function unlockStage4() {
    stage4Card.classList.remove("is-locked");
    stage4Status.textContent = "Active";
    stage4Input.disabled = false;
    stage4SubmitBtn.disabled = false;
    setStepState(4);
    stage4Card.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  if (stage4Form) {
    stage4Form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const guess = stage4Input.value.trim().toUpperCase();
      const digest = await sha256Hex(guess);
      if (STAGE_4_HASHES.has(digest)) {
        stage4Status.textContent = "Solved";
        stage4Status.classList.add("active-badge");
        stage4Feedback.textContent = "Target confirmed!";
        stage4Feedback.dataset.state = "success";
        stage4Input.disabled = true;
        stage4SubmitBtn.disabled = true;

        const today = new Date().toISOString().slice(0, 10);
        const winnerName = playerName || "Anonymous";
        const moveText = `${moves} moves`;
        const elapsedSec = challengeStartMs
          ? Math.max(1, Math.round((Date.now() - challengeStartMs) / 1000))
          : 0;

        lastCardStats = {
          name: winnerName,
          moves: moveText,
          time: formatDuration(elapsedSec),
          date: today,
        };
        downloadThankYouCard(lastCardStats);

        if (victoryFlagDisplay) victoryFlagDisplay.textContent = capturedFlagText;
        if (victoryMessage) {
          victoryMessage.textContent = `Well played, ${winnerName}! You aligned the binary circuit (${moveText}), decrypted the D_encrypter ciphertext, extracted the ImageCypher flag, and pinpointed the satellite OSINT target.`;
        }
        if (claimWinnerLink) {
          const entryLine = `${winnerName} | ${today} | ${moveText}`;
          const title = encodeURIComponent(`CTF Winner: ${winnerName}`);
          const body = encodeURIComponent(
            `I completed Operation: ImageCypher (all 4 stages)!\n\nLine for \`winners.txt\`:\n\`\`\`\n${entryLine}\n\`\`\``
          );
          claimWinnerLink.href = `https://github.com/Dulakshana-RAR/Dulakshana-RAR.github.io/issues/new?title=${title}&body=${body}`;
          claimWinnerLink.addEventListener(
            "click",
            () => {
              saveLocalWinner({
                name: winnerName,
                date: today,
                moves: moveText,
                local: true,
              });
              loadAndRenderWinners();
            },
            { once: true }
          );
        }

        setStepState(5);
        victoryCard.hidden = false;
        victoryCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } else {
        stage4Feedback.textContent =
          "Not quite. Keep exploring the signal and terrain.";
        stage4Feedback.dataset.state = "error";
      }
    });
  }

  if (playAgainBtn) {
    playAgainBtn.addEventListener("click", () => {
      window.location.reload();
    });
  }

  // --- Hall of Fame / Winners ---
  const winnersListEl = document.getElementById("winners-list");
  const winnersCountBadge = document.getElementById("winners-count-badge");

  function getLocalWinners() {
    try {
      const raw = localStorage.getItem(LOCAL_WINNERS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveLocalWinner(entry) {
    try {
      const current = getLocalWinners();
      current.push(entry);
      localStorage.setItem(LOCAL_WINNERS_KEY, JSON.stringify(current));
    } catch (_) {}
  }

  async function loadAndRenderWinners() {
    if (!winnersListEl) return;
    const official = [];
    try {
      const res = await fetch("winners.txt", { cache: "no-store" });
      if (res.ok) {
        const text = await res.text();
        text.split(/\r?\n/).forEach((line) => {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith("#")) return;
          const parts = trimmed.split("|").map((p) => p.trim());
          official.push({
            name: parts[0] || "Challenger",
            date: parts[1] || "",
            moves: parts[2] || "",
            local: false,
          });
        });
      }
    } catch (_) {}

    const combined = [...official, ...getLocalWinners()];
    winnersListEl.innerHTML = "";

    if (winnersCountBadge) {
      winnersCountBadge.textContent = `${combined.length} ${
        combined.length === 1 ? "Winner" : "Winners"
      }`;
    }

    if (combined.length === 0) {
      const emptyLi = document.createElement("li");
      emptyLi.className = "muted-copy";
      emptyLi.textContent = "No winners recorded yet. Be the first!";
      winnersListEl.appendChild(emptyLi);
      return;
    }

    combined.forEach((w, index) => {
      const li = document.createElement("li");
      li.className = "winner-row";

      const left = document.createElement("span");
      left.className = "winner-name";
      left.textContent = `#${index + 1} ${w.name}`;

      const right = document.createElement("span");
      right.className = "winner-meta";
      const metaParts = [w.date, w.moves, w.local ? "This browser" : ""].filter(
        Boolean
      );
      right.textContent = metaParts.join(" · ");

      li.appendChild(left);
      li.appendChild(right);
      winnersListEl.appendChild(li);
    });
  }

  loadAndRenderWinners();
})();

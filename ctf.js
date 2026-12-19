(() => {
  const STAGE_1_ANSWER = "D_ENCRYPTER";
  const STAGE_2_KEY = "KEY-42-RGB";
  const FINAL_FLAG = "FLAG{D_RAR_CYPHER_2026}";

  const progressBadge = document.getElementById("ctf-progress-badge");
  const stepIndicators = [
    document.getElementById("step-ind-1"),
    document.getElementById("step-ind-2"),
    document.getElementById("step-ind-3"),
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
        activeStage > 3 ? "3 / 3 Solved" : `Stage ${activeStage} / 3`;
    }
    stepIndicators.forEach((el, idx) => {
      if (!el) return;
      const stepNum = idx + 1;
      el.classList.toggle("is-done", stepNum < activeStage);
      el.classList.toggle("is-active", stepNum === activeStage);
    });
  }

  // --- Stage 1: Cipher Recon ---
  const stage1Form = document.getElementById("stage-1-form");
  const stage1Input = document.getElementById("stage-1-input");
  const stage1Feedback = document.getElementById("stage-1-feedback");
  const stage1Status = document.getElementById("stage-1-status");
  const stage2Card = document.getElementById("stage-2");
  const stage2Status = document.getElementById("stage-2-status");

  if (stage1Form) {
    stage1Form.addEventListener("submit", (e) => {
      e.preventDefault();
      const guess = stage1Input.value.trim().toUpperCase();
      if (guess === STAGE_1_ANSWER) {
        stage1Feedback.textContent =
          "Verified! Stage 2 (Binary Circuit Grid) is now unlocked.";
        stage1Feedback.dataset.state = "success";
        stage1Status.textContent = "Solved";
        stage1Status.classList.add("active-badge");
        stage1Input.disabled = true;
        stage1Form.querySelector('button[type="submit"]').disabled = true;
        unlockStage2();
      } else {
        stage1Feedback.textContent =
          "Not quite. Decode RF9FTkNSWVBURVI= from Base64 and try again.";
        stage1Feedback.dataset.state = "error";
      }
    });
  }

  // --- Stage 2: 4x4 Binary Circuit Grid ---
  const gridEl = document.getElementById("circuit-grid");
  const nodesOnlineEl = document.getElementById("nodes-online");
  const movesEl = document.getElementById("circuit-moves");
  const resetBtn = document.getElementById("circuit-reset");
  const stage2Feedback = document.getElementById("stage-2-feedback");

  let gridState = Array(16).fill(true);
  let moves = 0;
  let stage2Unlocked = false;
  let stage2Solved = false;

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
      cell.disabled = !stage2Unlocked || stage2Solved;
      cell.addEventListener("click", () => handleNodeClick(idx));
      gridEl.appendChild(cell);
    });

    if (nodesOnlineEl) nodesOnlineEl.textContent = `${onlineCount} / 16`;
    if (movesEl) movesEl.textContent = String(moves);
  }

  function handleNodeClick(idx) {
    if (!stage2Unlocked || stage2Solved) return;
    applyToggle(gridState, idx);
    moves += 1;
    renderGrid();

    if (gridState.every(Boolean)) {
      stage2Solved = true;
      stage2Status.textContent = "Solved";
      stage2Status.classList.add("active-badge");
      stage2Feedback.textContent = `Circuit aligned! Decryption Key generated: ${STAGE_2_KEY}`;
      stage2Feedback.dataset.state = "success";
      renderGrid();
      unlockStage3();
    }
  }

  function unlockStage2() {
    stage2Unlocked = true;
    stage2Card.classList.remove("is-locked");
    stage2Status.textContent = "Active";
    resetBtn.disabled = false;
    setStepState(2);
    renderGrid();
    stage2Card.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      if (stage2Unlocked && !stage2Solved) {
        initGridState();
      }
    });
  }

  initGridState();

  // --- Stage 3: ImageCypher Pixel Steganography ---
  const stage3Card = document.getElementById("stage-3");
  const stage3Status = document.getElementById("stage-3-status");
  const canvas = document.getElementById("stego-canvas");
  const channelButtons = document.querySelectorAll(".channel-btn");
  const keyForm = document.getElementById("stage-3-key-form");
  const keyInput = document.getElementById("stage-3-key");
  const decryptBtn = document.getElementById("stage-3-decrypt-btn");
  const flagForm = document.getElementById("stage-3-flag-form");
  const flagInput = document.getElementById("stage-3-flag");
  const submitFlagBtn = document.getElementById("stage-3-submit-btn");
  const stage3Feedback = document.getElementById("stage-3-feedback");
  const victoryCard = document.getElementById("ctf-victory");
  const playAgainBtn = document.getElementById("ctf-play-again");

  let currentChannel = "composite";
  let keyApplied = false;

  function drawStegoCanvas() {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const { width, height } = canvas;

    // Base dark-blue tech noise / matrix
    ctx.fillStyle = "#060d1c";
    ctx.fillRect(0, 0, width, height);

    for (let y = 0; y < height; y += 6) {
      for (let x = 0; x < width; x += 6) {
        const pulse = ((x * 13 + y * 7) % 55) + 18;
        if (currentChannel === "red") {
          ctx.fillStyle = `rgb(${pulse + 35}, 12, 18)`;
        } else if (currentChannel === "green") {
          ctx.fillStyle = `rgb(10, ${pulse + 45}, 24)`;
        } else if (currentChannel === "blue-lsb") {
          ctx.fillStyle = keyApplied ? "#030b1a" : `rgb(8, 28, ${pulse + 65})`;
        } else {
          ctx.fillStyle = `rgb(10, ${20 + (pulse % 20)}, ${pulse + 48})`;
        }
        ctx.fillRect(x, y, 5, 5);
      }
    }

    if (currentChannel === "blue-lsb" && keyApplied) {
      ctx.fillStyle = "#38bdf8";
      ctx.font = "600 16px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("LSB_DECODED:", width / 2, height / 2 - 14);
      ctx.fillStyle = "#e6f1ff";
      ctx.fillText(FINAL_FLAG, width / 2, height / 2 + 12);
    } else if (currentChannel === "blue-lsb" && !keyApplied) {
      ctx.fillStyle = "#7dd3fc";
      ctx.font = "600 13px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("LOCKED: APPLY STAGE 2 KEY", width / 2, height / 2);
    } else {
      ctx.fillStyle = "rgba(125, 211, 252, 0.25)";
      ctx.font = "500 11px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("IMAGECYPHER_RAW_STREAM", width / 2, height / 2);
    }
  }

  function unlockStage3() {
    stage3Card.classList.remove("is-locked");
    stage3Status.textContent = "Active";
    channelButtons.forEach((btn) => {
      btn.disabled = false;
    });
    keyInput.disabled = false;
    decryptBtn.disabled = false;
    flagInput.disabled = false;
    submitFlagBtn.disabled = false;
    setStepState(3);
    drawStegoCanvas();
    stage3Card.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  channelButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentChannel = btn.dataset.channel;
      channelButtons.forEach((b) =>
        b.setAttribute("aria-pressed", String(b === btn))
      );
      drawStegoCanvas();
    });
  });

  if (keyForm) {
    keyForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (keyInput.value.trim().toUpperCase() === STAGE_2_KEY) {
        keyApplied = true;
        stage3Feedback.textContent =
          "Key accepted! Switch to the Blue LSB channel to read the hidden flag.";
        stage3Feedback.dataset.state = "success";
        drawStegoCanvas();
      } else {
        stage3Feedback.textContent =
          "Invalid key. Check the key generated in Stage 2.";
        stage3Feedback.dataset.state = "error";
      }
    });
  }

  if (flagForm) {
    flagForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (flagInput.value.trim().toUpperCase() === FINAL_FLAG) {
        stage3Status.textContent = "Solved";
        stage3Status.classList.add("active-badge");
        stage3Feedback.textContent = "Flag captured!";
        stage3Feedback.dataset.state = "success";
        setStepState(4);
        victoryCard.hidden = false;
        victoryCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } else {
        stage3Feedback.textContent =
          "Incorrect flag format. Apply the Stage 2 key and inspect the Blue LSB channel.";
        stage3Feedback.dataset.state = "error";
      }
    });
  }

  if (playAgainBtn) {
    playAgainBtn.addEventListener("click", () => {
      window.location.reload();
    });
  }

  drawStegoCanvas();
})();

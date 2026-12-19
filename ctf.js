(() => {
  const STAGE_2_HASH =
    "39d1bfefece2a29f47cbf475374389c8997a46863b71000e69c507fe47ade661";
  const FINAL_FLAG_HASH =
    "8ef889cd6e82f77d03e9e95ab85ee2c7874cbc90dfa0aaf732c5fde685551abd";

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

  // --- Stage 1 (Icebreaker): 4x4 Binary Circuit Grid ---
  const gridEl = document.getElementById("circuit-grid");
  const nodesOnlineEl = document.getElementById("nodes-online");
  const movesEl = document.getElementById("circuit-moves");
  const resetBtn = document.getElementById("circuit-reset");
  const stage1Status = document.getElementById("stage-1-status");
  const stage1Feedback = document.getElementById("stage-1-feedback");

  let gridState = Array(16).fill(true);
  let moves = 0;
  let stage1Solved = false;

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
      cell.disabled = stage1Solved;
      cell.addEventListener("click", () => handleNodeClick(idx));
      gridEl.appendChild(cell);
    });

    if (nodesOnlineEl) nodesOnlineEl.textContent = `${onlineCount} / 16`;
    if (movesEl) movesEl.textContent = String(moves);
  }

  function handleNodeClick(idx) {
    if (stage1Solved) return;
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
      if (!stage1Solved) {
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

  const victoryFlagDisplay = document.getElementById("victory-flag-display");

  if (flagForm) {
    flagForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const guess = flagInput.value.trim().toUpperCase();
      const digest = await sha256Hex(guess);
      if (digest === FINAL_FLAG_HASH) {
        stage3Status.textContent = "Solved";
        stage3Status.classList.add("active-badge");
        stage3Feedback.textContent = "Flag captured!";
        stage3Feedback.dataset.state = "success";
        if (victoryFlagDisplay) victoryFlagDisplay.textContent = guess;
        setStepState(4);
        victoryCard.hidden = false;
        victoryCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } else {
        stage3Feedback.textContent =
          "Incorrect flag. Decode ctf_payload.png using ImageCypher.";
        stage3Feedback.dataset.state = "error";
      }
    });
  }

  if (playAgainBtn) {
    playAgainBtn.addEventListener("click", () => {
      window.location.reload();
    });
  }
})();

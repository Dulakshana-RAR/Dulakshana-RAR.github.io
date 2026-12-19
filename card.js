(() => {
  const GAME_URL = "https://dulakshana-rar.github.io/ctf.html";
  const rawParams = window.location.hash
    ? window.location.hash.slice(1)
    : window.location.search;
  const params = new URLSearchParams(rawParams);
  const rawName = params.get("name") || "Challenger";
  const nameCheck = window.CTFCard.validatePlayerName(rawName);
  const stats = {
    name: nameCheck.ok ? nameCheck.value : "Challenger",
    moves: params.get("moves") || "3 moves",
    time: params.get("time") || "00:30",
    date: params.get("date") || new Date().toISOString().slice(0, 10),
  };

  const previewImg = document.getElementById("card-preview-img");
  const shareBtn = document.getElementById("share-dare-btn");
  const whatsappLink = document.getElementById("share-whatsapp");
  const gmailLink = document.getElementById("share-gmail");
  const xLink = document.getElementById("share-x");
  const copyBtn = document.getElementById("copy-dare-btn");
  const downloadBtn = document.getElementById("card-download-btn");
  const feedback = document.getElementById("share-feedback");

  const rendered = window.CTFCard.renderToDataUrl(stats);
  if (previewImg) {
    previewImg.src = rendered.dataUrl;
    previewImg.alt = `Completion card for ${stats.name}`;
  }

  const dareText = `I just cracked all 4 stages of Operation: Cipher Breach (${stats.moves}, ${stats.time})! I dare you to beat it: ${GAME_URL}`;

  if (whatsappLink) {
    whatsappLink.href = `https://wa.me/?text=${encodeURIComponent(dareText)}`;
  }
  if (gmailLink) {
    const subject = encodeURIComponent(
      `I beat Operation: Cipher Breach — Dare you to try!`
    );
    const body = encodeURIComponent(dareText);
    gmailLink.href = `https://mail.google.com/mail/?view=cm&su=${subject}&body=${body}`;
  }
  if (xLink) {
    xLink.href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      dareText
    )}`;
  }

  if (downloadBtn) {
    downloadBtn.addEventListener("click", () => {
      window.CTFCard.download(stats);
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(dareText);
        if (feedback) {
          feedback.textContent = "Dare message copied to clipboard!";
          feedback.dataset.state = "success";
        }
      } catch (_) {}
    });
  }

  if (shareBtn) {
    shareBtn.addEventListener("click", async () => {
      if (navigator.share) {
        try {
          const blob = await new Promise((resolve) =>
            rendered.canvas.toBlob(resolve, "image/png")
          );
          const shareData = {
            title: "Operation: Cipher Breach — CTF Challenge",
            text: `I just cracked all 4 stages (${stats.moves}, ${stats.time})! I dare you to beat it:`,
            url: GAME_URL,
          };
          if (blob) {
            const file = new File([blob], rendered.filename, {
              type: "image/png",
            });
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
              shareData.files = [file];
            }
          }
          await navigator.share(shareData);
          return;
        } catch (err) {
          if (err && err.name === "AbortError") return;
        }
      }

      // Fallback if Web Share API is unavailable on desktop browser
      try {
        await navigator.clipboard.writeText(dareText);
        if (feedback) {
          feedback.textContent =
            "Dare text copied! Use WhatsApp, Gmail, or X buttons to share.";
          feedback.dataset.state = "success";
        }
      } catch (_) {}
    });
  }
})();

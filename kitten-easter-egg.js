(() => {
  const script = document.currentScript;
  const preview = new URLSearchParams(location.search).get("kitten") === "preview";
  const storageKey = "stickerbook.kitten.visit.v1";
  const visitTimeout = 30 * 60 * 1000;

  function readVisit() {
    return JSON.parse(sessionStorage.getItem(storageKey) || "null");
  }

  function registerPage() {
    try {
      const now = Date.now();
      const lastVisit = readVisit();
      const visit = lastVisit && now - lastVisit.lastPageAt < visitTimeout
        ? lastVisit
        : { target: Math.random() < 0.15 ? 1 + Math.floor(Math.random() * 3) : 0, page: 0 };
      visit.page += 1;
      visit.lastPageAt = now;
      sessionStorage.setItem(storageKey, JSON.stringify(visit));
      return visit.target === visit.page;
    } catch {
      return false;
    }
  }

  if (!preview && !registerPage()) return;

  let active = true;
  let pending;
  let removeKitten;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  function showKitten() {
    if (document.hidden || document.querySelector("dialog[open]")) {
      pending = setTimeout(showKitten, 900);
      return;
    }

    const kitten = document.createElement("button");
    const art = document.createElement("span");
    const sprite = document.createElement("img");
    art.className = "stickerbook-kitten-art";
    const heart = document.createElement("span");
    kitten.className = "stickerbook-kitten";
    kitten.type = "button";
    kitten.setAttribute("aria-label", "Погладить котёнка");
    sprite.alt = "";
    sprite.draggable = false;
    heart.className = "stickerbook-kitten-heart";
    heart.setAttribute("aria-hidden", "true");
    heart.textContent = "♥";
    art.append(sprite);
    kitten.append(art, heart);

    sprite.addEventListener("load", () => {
      if (!active) return;
      if (document.hidden || document.querySelector("dialog[open]")) {
        pending = setTimeout(showKitten, 900);
        return;
      }

      const style = document.createElement("style");
      style.textContent = `
        .stickerbook-kitten {
          position: fixed; z-index: 15; left: 0;
          bottom: max(10px, env(safe-area-inset-bottom, 0px));
          width: clamp(74px, 12vw, 106px); aspect-ratio: 1;
          display: grid; place-items: center; padding: 2px;
          border: 0; border-radius: 12px; background: transparent;
          cursor: pointer; touch-action: manipulation;
        }
        .stickerbook-kitten:focus-visible { outline: 2px solid #c59bf7; }
        .stickerbook-kitten-art {
          position: relative; display: block; width: 100%; aspect-ratio: 1;
          overflow: hidden; pointer-events: none;
          filter: drop-shadow(0 2px 3px #20103559);
        }
        .stickerbook-kitten-art img {
          position: absolute; top: 0; left: -600%;
          display: block; width: 700%; max-width: none; height: auto;
        }
        .stickerbook-kitten-heart {
          position: absolute; top: 0; left: 62%; opacity: 0; pointer-events: none;
          color: #e971a7; text-shadow: 0 1px 3px #33164e9c;
          font: 700 23px/1 system-ui, sans-serif;
        }
        .stickerbook-kitten[data-still] { left: auto; right: 12px; }
      `;
      document.head.append(style);
      document.body.append(kitten);
      const still = reducedMotion.matches || typeof kitten.animate !== "function";
      const routeDuration = 8500;
      let route;
      let frameRequest;
      let petting = false;

      function drawFrame() {
        const elapsed = Number(route.currentTime) || 0;
        const stopStart = routeDuration * .42;
        const stopEnd = routeDuration * .60;
        const moving = !petting && (elapsed < stopStart || elapsed >= stopEnd);
        const runningTime = elapsed < stopStart ? elapsed : elapsed - stopEnd;
        const frame = moving ? Math.floor(runningTime / 100) % 6 : 6;
        sprite.style.left = `${-100 * frame}%`;
        frameRequest = requestAnimationFrame(drawFrame);
      }
      let hideTimer;
      let greetingTimer;
      removeKitten = () => {
        clearTimeout(hideTimer);
        clearTimeout(greetingTimer);
        route?.cancel();
        cancelAnimationFrame(frameRequest);
        kitten.remove();
        style.remove();
        removeKitten = undefined;
      };

      if (still) {
        kitten.dataset.still = "";
        hideTimer = setTimeout(removeKitten, 5500);
      } else {
        route = kitten.animate([
          { transform: "translateX(-105%)", offset: 0 },
          { transform: "translateX(43vw)", offset: 0.42 },
          { transform: "translateX(43vw)", offset: 0.60 },
          { transform: "translateX(103vw)", offset: 1 },
        ], { duration: routeDuration, fill: "both" });
        drawFrame();
        route.onfinish = removeKitten;
      }

      kitten.addEventListener("click", () => {
        if (still) {
          heart.style.opacity = "1";
          return;
        }

        route.pause();
        petting = true;
        heart.animate([
          { opacity: 0, transform: "translateY(3px) scale(.8)" },
          { opacity: 1, transform: "translateY(-9px) scale(1.15)", offset: 0.3 },
          { opacity: 0, transform: "translateY(-23px)" },
        ], { duration: 1000, easing: "ease-out" });
        greetingTimer = setTimeout(() => {
          route.play();
          petting = false;
        }, 1050);
      }, { once: true });
    }, { once: true });
    const dateParts = new Intl.DateTimeFormat("en", {
      timeZone: "Europe/Moscow", month: "numeric", day: "numeric",
    }).formatToParts();
    const date = Object.fromEntries(dateParts.map(({ type, value }) => [type, value]));
    const holiday = date.month === "12" || (date.month === "1" && Number(date.day) <= 8);
    const costume = holiday ? "kitten-holiday-run.webp" : "kitten-run.webp";
    sprite.src = new URL(costume, script.src).href;
  }

  pending = setTimeout(showKitten, preview ? 400 : 3500 + Math.random() * 4500);
  window.addEventListener("pagehide", () => {
    active = false;
    clearTimeout(pending);
    removeKitten?.();
  });
})();

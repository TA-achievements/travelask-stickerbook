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
    const sprite = document.createElement("img");
    const heart = document.createElement("span");
    kitten.className = "stickerbook-kitten";
    kitten.type = "button";
    kitten.setAttribute("aria-label", "Погладить котёнка");
    sprite.alt = "";
    sprite.draggable = false;
    heart.className = "stickerbook-kitten-heart";
    heart.setAttribute("aria-hidden", "true");
    heart.textContent = "♥";
    kitten.append(sprite, heart);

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
          width: clamp(62px, 11vw, 83px); aspect-ratio: 1;
          display: grid; place-items: center; padding: 2px;
          border: 0; border-radius: 12px; background: transparent;
          cursor: pointer; touch-action: manipulation;
        }
        .stickerbook-kitten:focus-visible { outline: 2px solid #c59bf7; }
        .stickerbook-kitten img {
          display: block; width: 100%; height: auto; pointer-events: none;
          filter: drop-shadow(0 2px 3px #20103559);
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
      let stride;
      let hideTimer;
      let greetingTimer;
      removeKitten = () => {
        clearTimeout(hideTimer);
        clearTimeout(greetingTimer);
        route?.cancel();
        stride?.cancel();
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
        stride = sprite.animate([
          { transform: "translateY(0) rotate(-2deg)", offset: 0 },
          { transform: "translateY(-2px) rotate(2deg)", offset: 0.5 },
          { transform: "translateY(0) rotate(-2deg)", offset: 1 },
        ], { duration: 390, iterations: Infinity });
        route.onfinish = removeKitten;
      }

      kitten.addEventListener("click", () => {
        if (still) {
          heart.style.opacity = "1";
          return;
        }

        route.pause();
        stride.pause();
        heart.animate([
          { opacity: 0, transform: "translateY(3px) scale(.8)" },
          { opacity: 1, transform: "translateY(-9px) scale(1.15)", offset: 0.3 },
          { opacity: 0, transform: "translateY(-23px)" },
        ], { duration: 1000, easing: "ease-out" });
        greetingTimer = setTimeout(() => {
          route.play();
          stride.play();
        }, 1050);
      }, { once: true });
    }, { once: true });
    const dateParts = new Intl.DateTimeFormat("en", {
      timeZone: "Europe/Moscow", month: "numeric", day: "numeric",
    }).formatToParts();
    const date = Object.fromEntries(dateParts.map(({ type, value }) => [type, value]));
    const holiday = date.month === "12" || (date.month === "1" && Number(date.day) <= 8);
    const costume = holiday ? "kitten-easter-egg-holiday.webp" : "kitten-easter-egg.webp";
    sprite.src = new URL(costume, script.src).href;
  }

  pending = setTimeout(showKitten, preview ? 400 : 3500 + Math.random() * 4500);
  window.addEventListener("pagehide", () => {
    active = false;
    clearTimeout(pending);
    removeKitten?.();
  });
})();

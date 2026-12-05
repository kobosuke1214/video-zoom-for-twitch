// Video Zoom for Twitch (Unofficial) - MIT License
// Zooms and pans only the <video> inside the Twitch player, using a CSS transform.
// No network requests, no storage. Not affiliated with Twitch.

(() => {
  "use strict";

  const MIN_SCALE = 1;
  const MAX_SCALE = 8;
  const ZOOM_STEP = 1.0015; // zoom factor per pixel of wheel delta
  const DRAG_THRESHOLD = 4; // px of movement before a press counts as a drag

  const PLAYER_SELECTOR = '[data-a-target="video-player"], .video-player';
  // Presses on these elements are left to Twitch (play, volume, settings, links...)
  const CONTROL_SELECTOR =
    'button, input, select, textarea, label, a, [role="slider"], [role="menu"], ' +
    '[role="dialog"], [role="listbox"], [data-a-target="player-controls"], .player-controls, ' +
    '[data-a-target="player-settings-menu"], [data-a-target="player-overlay-video-stats"]';

  let drag = null; // current pan gesture
  let hovered = null; // video under the pointer, for Ctrl+0

  /** @type {WeakMap<HTMLVideoElement, {s:number, x:number, y:number, parent:HTMLElement|null, prevOverflow:string}>} */
  const states = new WeakMap();

  function getState(video) {
    let st = states.get(video);
    if (!st) {
      st = { s: 1, x: 0, y: 0, parent: null, prevOverflow: "" };
      states.set(video, st);
    }
    return st;
  }

  // The visible video in the player under the pointer (largest one, in case
  // Twitch keeps a hidden second <video> around).
  function findVideo(target) {
    if (!(target instanceof Element)) return null;
    const player = target.closest(PLAYER_SELECTOR);
    if (!player) return null;
    let best = null;
    let bestArea = 0;
    for (const v of player.querySelectorAll("video")) {
      const r = v.getBoundingClientRect();
      const scale = states.get(v)?.s || 1;
      const area = (r.width * r.height) / (scale * scale); // untransformed size
      if (area > bestArea) {
        best = v;
        bestArea = area;
      }
    }
    return best;
  }

  // Untransformed box of the video (getBoundingClientRect returns the transformed box).
  function baseRect(video, st) {
    const r = video.getBoundingClientRect();
    return {
      left: r.left - st.x,
      top: r.top - st.y,
      width: r.width / st.s,
      height: r.height / st.s,
    };
  }

  // Where the picture itself sits inside the w x h box. Twitch uses object-fit: contain,
  // so a box whose shape differs from the stream (theater mode, fullscreen on a
  // non-16:9 screen) has black bars, which must not count as part of the picture.
  function pictureRect(video, w, h) {
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const fit = getComputedStyle(video).objectFit;
    if (!vw || !vh || (fit !== "contain" && fit !== "scale-down")) {
      return { left: 0, top: 0, width: w, height: h };
    }
    let k = Math.min(w / vw, h / vh);
    if (fit === "scale-down") k = Math.min(k, 1);
    const pw = vw * k;
    const ph = vh * k;
    return { left: (w - pw) / 2, top: (h - ph) / 2, width: pw, height: ph };
  }

  // One axis: keep the zoomed picture covering the box; if it is still smaller
  // than the box, center it (as Twitch does at 1x).
  function clampAxis(pos, s, box, picStart, picSize) {
    if (picSize * s <= box) return (box - picSize * s) / 2 - picStart * s;
    return Math.min(-picStart * s, Math.max(box - (picStart + picSize) * s, pos));
  }

  function clamp(video, st, w, h) {
    st.s = Math.min(MAX_SCALE, Math.max(MIN_SCALE, st.s));
    const pic = pictureRect(video, w, h);
    st.x = clampAxis(st.x, st.s, w, pic.left, pic.width);
    st.y = clampAxis(st.y, st.s, h, pic.top, pic.height);
  }

  // Re-clamp when the player box changes size without a window resize
  // (theater mode, collapsing chat or the side bar).
  const resizeObserver = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const video = entry.target;
      const st = states.get(video);
      if (!st || !st.parent) continue;
      const base = baseRect(video, st);
      if (base.width <= 0 || base.height <= 0) continue; // hidden for a moment
      clamp(video, st, base.width, base.height);
      apply(video, st);
    }
  });

  function apply(video, st) {
    if (st.s <= 1.0001) {
      st.s = 1;
      st.x = 0;
      st.y = 0;
      if (st.parent) {
        // Only undo what this script set.
        video.style.removeProperty("transform");
        video.style.removeProperty("transform-origin");
        st.parent.style.overflow = st.prevOverflow;
        st.parent = null;
        resizeObserver.unobserve(video);
      }
      if (drag && drag.video === video) endDrag();
      return;
    }
    if (!st.parent && video.parentElement) {
      st.parent = video.parentElement;
      st.prevOverflow = st.parent.style.overflow;
      st.parent.style.overflow = "hidden";
      resizeObserver.observe(video);
    }
    video.style.transformOrigin = "0 0";
    video.style.transform = `translate(${st.x}px, ${st.y}px) scale(${st.s})`;
  }

  function reset(video) {
    const st = states.get(video);
    if (!st || !st.parent) return;
    st.s = 1;
    apply(video, st);
  }

  // ---- Zoom: Ctrl + wheel (Chrome also delivers touchpad pinch as Ctrl + wheel)

  document.addEventListener(
    "wheel",
    (e) => {
      if (!e.ctrlKey) return;
      const video = findVideo(e.target);
      if (!video) return;
      e.preventDefault(); // stop the browser page zoom
      e.stopPropagation();

      const st = getState(video);
      const base = baseRect(video, st);
      const px = e.clientX - base.left; // pointer position inside the box
      const py = e.clientY - base.top;
      const cx = (px - st.x) / st.s; // video point currently under the pointer
      const cy = (py - st.y) / st.s;

      hovered = video; // in case the pointer has not moved since the page loaded
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
      // Clamp the scale first, so hitting the limit does not shift the video.
      st.s = Math.min(MAX_SCALE, Math.max(MIN_SCALE, st.s * Math.pow(ZOOM_STEP, -dy)));
      st.x = px - cx * st.s; // keep that point under the pointer
      st.y = py - cy * st.s;
      clamp(video, st, base.width, base.height);
      apply(video, st);

      // Zooming during a drag: restart the drag from here so the video does not jump.
      if (drag && drag.video === video) {
        drag.sx = e.clientX;
        drag.sy = e.clientY;
        drag.ox = st.x;
        drag.oy = st.y;
      }
    },
    { passive: false, capture: true }
  );

  // ---- Pan: drag while zoomed
  function endDrag() {
    if (!drag) return;
    document.documentElement.style.cursor = drag.prevCursor;
    document.documentElement.style.userSelect = drag.prevUserSelect;
    drag = null;
  }

  document.addEventListener(
    "mousedown",
    (e) => {
      if (e.button !== 0) return;
      if (e.target instanceof Element && e.target.closest(CONTROL_SELECTOR)) return;
      const video = findVideo(e.target);
      if (!video) return;
      const st = states.get(video);
      if (!st || st.s <= 1) return;
      drag = {
        video,
        st,
        sx: e.clientX,
        sy: e.clientY,
        ox: st.x,
        oy: st.y,
        moved: false,
        prevUserSelect: document.documentElement.style.userSelect,
        prevCursor: document.documentElement.style.cursor,
      };
    },
    true
  );

  document.addEventListener(
    "mousemove",
    (e) => {
      if (!drag) return;
      if (!(e.buttons & 1)) {
        // The mouseup was lost (focus change, context menu...): stop dragging.
        endDrag();
        return;
      }
      const dx = e.clientX - drag.sx;
      const dy = e.clientY - drag.sy;
      if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      if (!drag.moved) {
        drag.moved = true;
        document.documentElement.style.userSelect = "none";
        window.getSelection()?.removeAllRanges();
      }
      e.preventDefault();
      const { video, st } = drag;
      const base = baseRect(video, st);
      st.x = drag.ox + dx;
      st.y = drag.oy + dy;
      clamp(video, st, base.width, base.height);
      apply(video, st);
      document.documentElement.style.cursor = "grabbing";
    },
    true
  );

  document.addEventListener(
    "mouseup",
    () => {
      if (!drag) return;
      if (drag.moved) {
        // Swallow the click (and a dblclick after two quick drags) that follows a drag,
        // so the stream does not pause or toggle fullscreen.
        const swallow = (ev) => {
          ev.stopPropagation();
          ev.preventDefault();
        };
        document.addEventListener("click", swallow, { capture: true, once: true });
        document.addEventListener("dblclick", swallow, { capture: true, once: true });
        setTimeout(() => {
          document.removeEventListener("click", swallow, true);
          document.removeEventListener("dblclick", swallow, true);
        }, 0);
      }
      endDrag();
    },
    true
  );

  window.addEventListener("blur", endDrag);

  // ---- Reset: Ctrl+0 (Cmd+0 on Mac) while the pointer is over the video
  document.addEventListener(
    "mouseover",
    (e) => {
      hovered = findVideo(e.target);
    },
    true
  );
  document.addEventListener(
    "mouseout",
    (e) => {
      if (!e.relatedTarget) hovered = null; // pointer left the page
    },
    true
  );

  document.addEventListener(
    "keydown",
    (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      // Not e.code "Numpad0": with NumLock off that key is Insert (Ctrl+Insert = copy).
      if (e.key !== "0" && e.code !== "Digit0") return;
      if (hovered && !hovered.isConnected) hovered = null;
      const st = hovered && states.get(hovered);
      if (!st || st.s <= 1) return; // not zoomed: keep the normal browser shortcut
      e.preventDefault();
      e.stopPropagation();
      reset(hovered);
    },
    true
  );

  // ---- Reset on channel change (Twitch switches pages without reloading).
  // Compare only the path, so query-string changes on the same channel keep the zoom.
  let lastPath = location.pathname;
  const checkPath = () => {
    if (location.pathname === lastPath) return;
    lastPath = location.pathname;
    document.querySelectorAll("video").forEach(reset);
  };
  if (window.navigation) {
    window.navigation.addEventListener("navigatesuccess", checkPath);
  }
  setInterval(checkPath, 1000); // fallback

  // ---- Re-fit after window resize / fullscreen toggle
  const refit = () => {
    document.querySelectorAll("video").forEach((video) => {
      const st = states.get(video);
      if (!st || !st.parent) return;
      const base = baseRect(video, st);
      if (base.width <= 0 || base.height <= 0) return;
      clamp(video, st, base.width, base.height);
      apply(video, st);
    });
  };
  window.addEventListener("resize", refit);
  document.addEventListener("fullscreenchange", () => setTimeout(refit, 100));
})();

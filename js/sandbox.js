import "./main.js";
import { boardItems } from "../data/sandbox.js";

const viewport = document.querySelector("[data-board]");
const canvas   = document.querySelector("[data-board-canvas]");
const recenter = document.querySelector("[data-board-recenter]");
const modal    = document.querySelector("[data-board-modal]");
const modalArt   = document.querySelector("[data-modal-art]");
const modalMeta  = document.querySelector("[data-modal-meta]");
const modalTitle = document.querySelector("[data-modal-title]");
const modalDesc  = document.querySelector("[data-modal-desc]");
const modalLink  = document.querySelector("[data-modal-link]");
const modalLinkLabel = document.querySelector("[data-modal-link-label]");

function renderVisual(item) {
  if (item.img) {
    return `<img src="${item.img}" alt="${(item.title || "").replace(/"/g, "&quot;")}" loading="lazy" />`;
  }
  return renderArt(item.art);
}

function renderArt(art) {
  if (!art) return "";
  switch (art.kind) {
    case "scene": {
      const overlay = art.overlay
        ? `<span class="art-overlay">${art.overlay.replace(/\n/g, "<br/>")}</span>` : "";
      return `<div class="art art-scene"
        style="background:linear-gradient(135deg, ${art.from} 0%, ${art.to} 100%);">
        <span class="art-glyph">${art.glyph || "✿"}</span>
        ${overlay}
      </div>`;
    }
    case "perfetti":
      return `<div class="art art-perfetti">
        <div class="art-perfetti-screen">
          <span class="art-perfetti-line">PERFETTI</span>
          <span class="art-perfetti-line">PERFETTI</span>
          <span class="art-perfetti-line">PERFETTI</span>
        </div>
        <span class="art-spark art-spark-a">✦</span>
        <span class="art-spark art-spark-b">✦</span>
      </div>`;
    case "landing":
      return `<div class="art art-landing"
        style="background:linear-gradient(180deg, ${art.from}, ${art.to});">
        <span class="art-landing-tag">— ready</span>
        <h4 class="art-landing-title">${art.title}</h4>
        <span class="art-landing-cta">join us</span>
      </div>`;
    case "letter":
      return `<div class="art art-letter"
        style="background:linear-gradient(135deg, ${art.from}, ${art.to});">
        <span class="art-letter-mark">${art.letter}</span>
      </div>`;
    case "stickers":
      return `<div class="art art-stickers">
        <span class="sticker s1">★</span>
        <span class="sticker s2">moon</span>
        <span class="sticker s3">◐</span>
        <span class="sticker s4">soft</span>
        <span class="sticker s5">✿</span>
      </div>`;
    case "poster":
      return `<div class="art art-poster"
        style="background:linear-gradient(180deg, ${art.from}, ${art.to});">
        <span class="art-poster-meta">${art.small}</span>
        <h4 class="art-poster-title">${art.line1}<br/><em>${art.line2}</em></h4>
      </div>`;
    case "phone":
      return `<div class="art art-phone">
        <div class="art-phone-screen"
          style="background:linear-gradient(160deg, ${art.from}, ${art.to});">
          <span class="art-phone-word">${art.word}</span>
          <span class="art-phone-cta">listen tonight →</span>
        </div>
      </div>`;
    case "social-poster":
      return `<div class="art art-social">
        <span class="art-social-meta">BRIDGING THE TECHNOLOGY GAP</span>
        <h4 class="art-social-title">Paving the Way to a Digitally Inclusive Future</h4>
        <div class="art-social-people"><span>◯</span><span>◯</span></div>
        <span class="art-social-foot">GROUP 7</span>
      </div>`;
    case "note":
      return `<div class="art art-note">
        <span class="art-note-text">${art.text}</span>
        <span class="art-note-sub">${art.sub}</span>
      </div>`;
    default:
      return "";
  }
}

const COLS = 7;
const ROWS = Math.ceil(boardItems.length / COLS);
const CELL_W = 440;
const CELL_H = 420;
const PAD_X   = 340;
const PAD_TOP = 340;
const PAD_BOT = 340;
const CANVAS_W = COLS * CELL_W + PAD_X * 2;
const CANVAS_H = ROWS * CELL_H + PAD_TOP + PAD_BOT;
const CX = CANVAS_W / 2;
const CY = CANVAS_H / 2;

canvas.style.width  = CANVAS_W + "px";
canvas.style.height = CANVAS_H + "px";

function jitter(seed, range) {
  const v = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return ((v - Math.floor(v)) * 2 - 1) * range;
}

function placedCards() {
  return boardItems.map((it, i) => {
    const col = i % COLS;
    const row = Math.floor(i / COLS);

    const x = (col - (COLS - 1) / 2) * CELL_W + jitter(i + 1, 55);
    const y = (row - (ROWS - 1) / 2) * CELL_H + jitter(i + 11, 50);

    const rot = jitter(i + 7, 6);
    return { ...it, x, y, rot };
  });
}

const items = placedCards();

function renderCards() {
  const html = items.map((it) => `
    <button class="board-card board-card-${it.type}"
            data-card-id="${it.id}"
            style="left:${CX + it.x}px; top:${CY + it.y}px; --card-rot:${it.rot.toFixed(2)}deg;"
            type="button">
      <div class="board-card-art">${renderVisual(it)}</div>
      <p class="board-card-caption">${it.title}</p>
      ${it.meta ? `<span class="board-card-meta">${it.meta}</span>` : ""}
    </button>
  `).join("");
  canvas.insertAdjacentHTML("beforeend", html);
}
renderCards();

let panX = 0;
let panY = 0;
let dragging = false;
let dragMoved = false;
let startX = 0, startY = 0;
let originX = 0, originY = 0;

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

const PAN_SLACK = 220;
function clampPan() {
  const r = viewport.getBoundingClientRect();
  if (CANVAS_W > r.width) {
    panX = clamp(panX, r.width - CANVAS_W - PAN_SLACK, PAN_SLACK);
  } else {
    panX = (r.width - CANVAS_W) / 2;
  }
  if (CANVAS_H > r.height) {
    panY = clamp(panY, r.height - CANVAS_H - PAN_SLACK, PAN_SLACK);
  } else {
    panY = (r.height - CANVAS_H) / 2;
  }
}

function apply() {
  canvas.style.transform = `translate3d(${panX}px, ${panY}px, 0)`;
}

function recenterBoard(animate = true) {
  const r = viewport.getBoundingClientRect();
  panX = r.width  / 2 - CANVAS_W / 2;
  panY = r.height / 2 - CANVAS_H / 2;
  clampPan();
  if (animate) {
    canvas.style.transition = "transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)";
    apply();
    setTimeout(() => { canvas.style.transition = ""; }, 720);
  } else {
    apply();
  }
}
recenterBoard(false);
window.addEventListener("resize", () => recenterBoard(false));
recenter?.addEventListener("click", () => recenterBoard(true));

viewport.addEventListener("pointerdown", (e) => {
  if (e.target.closest("[data-board-recenter]")) return;
  dragging = true;
  dragMoved = false;
  startX = e.clientX;
  startY = e.clientY;
  originX = panX;
  originY = panY;
  viewport.setPointerCapture(e.pointerId);
  viewport.classList.add("grabbing");
});
viewport.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  const dx = e.clientX - startX;
  const dy = e.clientY - startY;
  if (!dragMoved && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) {
    dragMoved = true;
    viewport.classList.add("did-drag");
  }
  panX = originX + dx;
  panY = originY + dy;
  clampPan();
  apply();
});
function endDrag(e) {
  if (!dragging) return;
  dragging = false;
  viewport.classList.remove("grabbing");
  if (e?.pointerId != null) {
    try { viewport.releasePointerCapture(e.pointerId); } catch {}
  }
  setTimeout(() => viewport.classList.remove("did-drag"), 0);
}
viewport.addEventListener("pointerup", endDrag);
viewport.addEventListener("pointercancel", endDrag);
viewport.addEventListener("pointerleave", endDrag);

viewport.tabIndex = 0;
viewport.addEventListener("keydown", (e) => {
  const step = e.shiftKey ? 200 : 80;
  let h = false;
  if (e.key === "ArrowLeft")  { panX += step; h = true; }
  if (e.key === "ArrowRight") { panX -= step; h = true; }
  if (e.key === "ArrowUp")    { panY += step; h = true; }
  if (e.key === "ArrowDown")  { panY -= step; h = true; }
  if (e.key === "0" || e.key.toLowerCase() === "c") { recenterBoard(true); h = true; }
  if (h) {
    e.preventDefault();
    clampPan();
    canvas.style.transition = "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)";
    apply();
    setTimeout(() => { canvas.style.transition = ""; }, 420);
  }
});

canvas.addEventListener("click", (e) => {
  if (viewport.classList.contains("did-drag")) {
    e.preventDefault();
    e.stopPropagation();
    return;
  }
  const card = e.target.closest("[data-card-id]");
  if (!card) return;
  const id = card.dataset.cardId;
  const item = boardItems.find((b) => b.id === id);
  if (!item) return;

  if (item.url) {

    window.open(item.url, "_blank", "noopener,noreferrer");
    return;
  }
  openModal(item);
});

function prettyHost(url) {
  try {
    const u = new URL(url);
    return u.host.replace(/^www\./, "");
  } catch {
    return "visit";
  }
}

function openModal(item) {
  modalArt.innerHTML  = renderVisual(item);
  modalMeta.textContent  = item.meta || "";
  modalTitle.textContent = item.title;
  modalDesc.textContent  = item.desc || "";

  if (item.url) {
    modalLink.href = item.url;
    modalLinkLabel.textContent = `visit ${prettyHost(item.url)}`;
    modalLink.hidden = false;
  } else {
    modalLink.hidden = true;
    modalLink.removeAttribute("href");
  }

  modal.hidden = false;
  requestAnimationFrame(() => requestAnimationFrame(() => modal.classList.add("open")));
  document.body.style.overflow = "hidden";
}
function closeModal() {
  modal.classList.remove("open");
  document.body.style.overflow = "";
  setTimeout(() => { modal.hidden = true; }, 320);
}
modal.querySelectorAll("[data-board-modal-close]").forEach((el) =>
  el.addEventListener("click", closeModal)
);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modal.hidden) closeModal();
});

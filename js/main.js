import { projects, getProject } from "../data/projects.js";
import { blogs, getBlog }       from "../data/blogs.js";
import { currently, social }    from "../data/extras.js";

const NAV_LINKS = [
  { label: "about", href: "/about.html" },
  { label: "work", href: "/work.html" },
  { label: "blog", href: "/blog.html" },
  { label: "sandbox", href: "/sandbox.html" },
  { label: "contact", href: "/contact.html" },
];

function mountNav(active = "") {
  const root = document.querySelector("[data-nav]");
  if (!root) return;
  const links = NAV_LINKS.map(
    (l) => `
      <li>
        <a href="${l.href}" class="nav-link${active === l.label ? " active" : ""}">${l.label}</a>
      </li>`
  ).join("");
  root.innerHTML = `
    <div class="nav-inner">
      <a href="/index.html" class="nav-logo" aria-label="KSR — home">KSR</a>
      <ul class="nav-links">${links}</ul>
    </div>`;

}

function mountSiteGradient() {
  if (document.querySelector(".site-gradient")) return;
  const el = document.createElement("div");
  el.className = "site-gradient";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = `
    <span class="grad-blob grad-blob-a"></span>
    <span class="grad-blob grad-blob-b"></span>
    <span class="grad-blob grad-blob-c"></span>
    <span class="grad-blob grad-blob-d"></span>`;
  document.body.prepend(el);
}
mountSiteGradient();

const FOOTER_CURRENTLY = [
  { kind: "reading",      title: "tomb of sand, studying sentences like case studies" },
  { kind: "listening",    title: "espresso, branding my personality for 3 minutes" },
  { kind: "watching",     title: "abbott elementary, character arcs noted" },
  { kind: "eating",       title: "maggi, low effort high retention meal" },
  { kind: "drinking",     title: "chai, daily ritual with strong positioning" },
  { kind: "saving",       title: "posts, collecting ideas i will repurpose later" },
  { kind: "opening",      title: "tabs, research or avoidance unclear" },
  { kind: "thinking",     title: "about everything, no clear call to action" },
];

function mountFooter() {
  const root = document.querySelector("[data-footer]");
  if (!root) return;
  const year = new Date().getFullYear();
  root.innerHTML = `
    <div class="footer-inner">
      <div class="footer-cta">
        <div>
          <p class="footer-kicker">contact</p>
          <h2 class="footer-headline">if you've read this far, write to me.</h2>
        </div>
        <a class="footer-email" href="mailto:sharanyadoesstuff@gmail.com">
          sharanyadoesstuff@gmail.com
          <span class="footer-email-arrow" aria-hidden="true">→</span>
        </a>
      </div>

      <div class="footer-currently" data-footer-currently aria-live="polite">
        <span class="footer-currently-label">currently</span>
        <span class="footer-currently-stage">
          <span class="footer-currently-item is-active">
            <span class="footer-currently-kind">${FOOTER_CURRENTLY[0].kind}</span>
            <em class="footer-currently-title">${FOOTER_CURRENTLY[0].title}</em>
          </span>
        </span>
      </div>

      <div class="footer-meta">
        <div class="footer-colophon">
          <span>sharanya reddy</span>
          <span class="dot">·</span>
          <span>hyderabad, in</span>
          <span class="dot">·</span>
          <span>©${year}</span>
        </div>
        <nav class="footer-links" aria-label="site">
          <a href="index.html">home</a>
          <a href="about.html">about</a>
          <a href="work.html">work</a>
          <a href="blog.html">blog</a>
          <a href="sandbox.html">sandbox</a>
        </nav>
      </div>
    </div>`;
  startCurrentlyTicker(root);
}

function startCurrentlyTicker(footerRoot) {
  const wrap = footerRoot.querySelector("[data-footer-currently]");
  if (!wrap || wrap.__tickerStarted) return;
  wrap.__tickerStarted = true;
  const stage = wrap.querySelector(".footer-currently-stage");
  if (!stage) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || FOOTER_CURRENTLY.length < 2) return;

  let idx = 0;
  let visible = true;
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((e) => { visible = e.isIntersecting; });
      }, { threshold: 0.01 })
    : null;
  io?.observe(wrap);

  const swap = () => {
    if (!visible) return;
    idx = (idx + 1) % FOOTER_CURRENTLY.length;
    const next = FOOTER_CURRENTLY[idx];
    const incoming = document.createElement("span");
    incoming.className = "footer-currently-item is-entering";
    incoming.innerHTML = `
      <span class="footer-currently-kind">${next.kind}</span>
      <em class="footer-currently-title">${next.title}</em>`;
    const outgoing = stage.querySelector(".footer-currently-item.is-active");
    stage.appendChild(incoming);
    void incoming.offsetWidth;
    incoming.classList.remove("is-entering");
    incoming.classList.add("is-active");
    if (outgoing) {
      outgoing.classList.remove("is-active");
      outgoing.classList.add("is-leaving");
      setTimeout(() => outgoing.remove(), 700);
    }
  };

  setInterval(swap, 5500);
}

function mountPageMark(active) {
  if (document.querySelector(".page-mark")) return;
  const label = (active || "index").toString();
  const el = document.createElement("div");
  el.className = "page-mark";
  el.setAttribute("aria-hidden", "true");
  el.textContent = `Sharanya Reddy · KSR — ${label}`;
  document.body.appendChild(el);
}

let _io = null;
function _ensureObserver() {
  if (_io) return _io;
  if (!("IntersectionObserver" in window)) return null;
  _io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, idx) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add("in"), idx * 60);
          _io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.05, rootMargin: "0px 0px -40px 0px" }
  );
  return _io;
}

function setupReveal() {
  const io = _ensureObserver();
  const els = document.querySelectorAll(".fade-up:not(.in)");
  if (!io) {
    els.forEach((e) => e.classList.add("in"));
    return;
  }
  els.forEach((el) => io.observe(el));
}

function watchForNewReveals() {
  if (!("MutationObserver" in window)) return;
  const mo = new MutationObserver((mutations) => {
    let needsScan = false;
    for (const m of mutations) {
      for (const node of m.addedNodes) {
        if (node.nodeType !== 1) continue;
        if (node.classList?.contains("fade-up") || node.querySelector?.(".fade-up")) {
          needsScan = true;
          break;
        }
      }
      if (needsScan) break;
    }
    if (needsScan) setupReveal();
  });
  mo.observe(document.body, { childList: true, subtree: true });
}

function setupMagnets() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (window.matchMedia("(hover: none)").matches) return;
  document.querySelectorAll("[data-magnet]").forEach((el) => {
    let raf;
    const reset = () => { el.style.transform = ""; };
    el.addEventListener("mousemove", (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.transform = `translate(${x * 0.18}px, ${y * 0.22}px)`;
      });
    });
    el.addEventListener("mouseleave", reset);
  });
}

function setupPhotostrip() {
  const wrap = document.querySelector("[data-photostrip]");
  if (!wrap) return;
  const card = wrap.querySelector(".strip-card");
  if (!card) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const noHover = window.matchMedia("(hover: none)").matches;
  if (!reduced && !noHover) {
    let raf;
    wrap.addEventListener("mousemove", (e) => {
      const rect = wrap.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rx = (-y * 10).toFixed(2);
        const ry = (x * 12).toFixed(2);
        card.style.setProperty("--tilt-x", `${rx}deg`);
        card.style.setProperty("--tilt-y", `${ry}deg`);
        card.style.setProperty("--lift", `12px`);
      });
    });
    wrap.addEventListener("mouseleave", () => {
      card.style.setProperty("--tilt-x", "0deg");
      card.style.setProperty("--tilt-y", "0deg");
      card.style.setProperty("--lift", "0px");
    });
  }
}

let _pageLeaveAttached = false;
function setupPageTransitions() {
  if (_pageLeaveAttached) return;
  _pageLeaveAttached = true;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const isInternal = (a) => {
    const href = a.getAttribute("href");
    if (!href) return false;
    if (a.target && a.target !== "_self") return false;
    if (a.hasAttribute("download")) return false;
    if (/^(mailto:|tel:|javascript:|#)/i.test(href)) return false;
    if (href.startsWith("//")) return false;
    if (/^https?:\/\//i.test(href)) {
      try {
        const u = new URL(href);
        return u.origin === location.origin;
      } catch { return false; }
    }
    return true;
  };

  document.addEventListener("click", (e) => {
    if (e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const a = e.target.closest("a");
    if (!a || !isInternal(a)) return;
    const href = a.getAttribute("href");
    try {
      const dest = new URL(href, location.href);
      if (dest.href === location.href) return;
    } catch {}
    e.preventDefault();
    document.body.classList.add("page-leaving");
    setTimeout(() => { window.location.href = href; }, 600);
  });

  window.addEventListener("pageshow", () => {
    document.body.classList.remove("page-leaving");
  });
}

function forceFavicon() {
  document.querySelectorAll("link[rel~='icon'], link[rel='shortcut icon'], link[rel='apple-touch-icon']").forEach(l => l.remove());
  const link = document.createElement("link");
  link.rel = "icon";
  link.type = "image/svg+xml";
  link.href = "/favicon.svg?v=heart2";
  document.head.appendChild(link);
}

function initChrome(active) {
  forceFavicon();
  mountNav(active);
  mountFooter();
  mountPageMark(active);
  setupReveal();
  watchForNewReveals();
  setupMagnets();
  setupPhotostrip();
  setupPageTransitions();
}

function splitDate(d) {
  const m = String(d).match(/^(\w+)\s+(\d+),\s+(\d+)$/);
  if (!m) return { day: "·", month: "", year: "" };
  return { day: m[2], month: m[1].slice(0, 3).toLowerCase(), year: m[3] };
}

function renderProjectCard(p, sliceTools) {
  const tools = sliceTools ? p.tools.slice(0, 3) : p.tools;
  return `
    <a class="work-card fade-up" href="/work/${p.slug}">
      <div class="cover">
        <span class="year">${p.year}</span>
        <span class="role">${p.role}</span>
      </div>
      <div class="body">
        <h4>${p.title}</h4>
        <p class="tag">${p.tagline}</p>
        <div class="tools">${tools.map((t) => `<span class="pill">${t}</span>`).join("")}</div>
      </div>
    </a>`;
}

function renderBlogCard(b) {
  const d = splitDate(b.date);
  return `
    <a class="blog-card fade-up" href="/blog/${b.slug}">
      <div class="date-block">
        <span class="day">${d.day}</span>
        <span class="month">${d.month}</span>
        <span class="year-mini">${d.year}</span>
      </div>
      <div class="body">
        <div class="meta">
          <span class="tag-pill">${b.tag}</span>
          <span class="dot">·</span>
          <span>${b.readTime}</span>
        </div>
        <h4>${b.title}</h4>
        <p class="excerpt">${b.excerpt}</p>
        <span class="read-more">read the letter →</span>
      </div>
    </a>`;
}

function renderCurrentlyGrid() {
  const currWrap = document.querySelector("[data-currently]");
  if (!currWrap) return;
  currWrap.innerHTML = currently
    .map(
      (c) => `
      <article class="currently-card fade-up">
        <span class="label">${c.label}</span>
        <h4 class="title">${c.title}</h4>
        <span class="by">${c.by}</span>
        <p class="note">${c.note}</p>
      </article>`
    )
    .join("");
}

function renderHome() {

}

function renderAbout() {
  renderCurrentlyGrid();
  startAgeCounter();
}

const BIRTHDAY_MS = new Date("2004-07-21T02:30:00Z").getTime();
const MS_PER_YEAR = 365.25 * 24 * 60 * 60 * 1000;

function startAgeCounter() {
  const el = document.getElementById("age-counter");
  if (!el) return;
  function tick() {
    const age = (Date.now() - BIRTHDAY_MS) / MS_PER_YEAR;
    el.textContent = age.toFixed(10);
    requestAnimationFrame(tick);
  }
  tick();
}

function renderWork() {
  const wrap = document.querySelector("[data-work-grid]");
  if (wrap) wrap.innerHTML = projects.map((p) => renderProjectCard(p, false)).join("");
}

function renderBlog() {
  const wrap = document.querySelector("[data-blog-grid]");
  if (wrap) wrap.innerHTML = blogs.map(renderBlogCard).join("");
}

function renderContact() {
  const wrap = document.querySelector("[data-social-grid]");
  if (wrap) {
    wrap.innerHTML = social
      .map(
        (s) => `
        <a class="social-card fade-up" href="${s.url}" target="_blank" rel="noopener">
          <span class="name">${s.name}</span>
          <span class="handle">${s.handle}</span>
          <span class="blurb">${s.blurb}</span>
        </a>`
      )
      .join("");
  }
}

function renderPost() {
  const root = document.querySelector("[data-post]");
  if (!root) return;
  const m = location.pathname.match(/\/blog\/([^/?#]+)/);
  const slug = (m ? decodeURIComponent(m[1]) : null)
    || new URLSearchParams(location.search).get("slug")
    || blogs[0].slug;
  const b = getBlog(slug);
  if (!b) {
    root.innerHTML = `
      <div class="article">
        <p class="crumbs"><a href="/blog.html">← back to blog</a></p>
        <h1>not found</h1>
        <p class="lede">this letter never arrived. try the <a href="/blog.html">blog page</a>.</p>
      </div>`;
    return;
  }
  document.title = `${b.title} · sharanya reddy`;
  root.innerHTML = `
    <div class="article">
      <p class="crumbs"><a href="/blog.html">blog</a> <span>/</span> <span>${b.tag}</span></p>
      <div class="meta-row">
        <span>${b.date}</span><span class="dot">·</span>
        <span>${b.readTime}</span><span class="dot">·</span>
        <span>${b.tag}</span>
      </div>
      <h1>${b.title}</h1>
      <p class="lede">${b.excerpt}</p>
      <div class="article-cover" style="background:${b.cover}"></div>
      <div class="body">
        ${b.body.map((para) => `<p>${para}</p>`).join("")}
      </div>
      <div class="article-end">
        <div class="end-mark">— with love, s</div>
        <p>if this letter found you on a quiet sunday, that was the plan</p>
        <a href="/blog.html" class="btn btn-ghost btn-tiny">read another →</a>
      </div>
    </div>`;
}

function renderProject() {
  const root = document.querySelector("[data-project]");
  if (!root) return;
  const m = location.pathname.match(/\/work\/([^/?#]+)/);
  const slug = (m ? decodeURIComponent(m[1]) : null)
    || new URLSearchParams(location.search).get("slug")
    || projects[0].slug;
  const p = getProject(slug);
  if (!p) {
    root.innerHTML = `
      <div class="article">
        <p class="crumbs"><a href="/work.html">← back to work</a></p>
        <h1>not found</h1>
        <p class="lede">that project has wandered off. try the <a href="/work.html">work page</a>.</p>
      </div>`;
    return;
  }
  document.title = `${p.title} · sharanya reddy`;
  root.innerHTML = `
    <div class="article">
      <p class="crumbs"><a href="/work.html">work</a> <span>/</span> <span>${p.title}</span></p>
      <div class="meta-row">
        <span>${p.year}</span><span class="dot">·</span>
        <span>${p.role}</span>
      </div>
      <h1>${p.title}</h1>
      <p class="lede">${p.tagline}</p>
      <div class="article-cover" style="background:${p.cover}"></div>
      <div class="info-card">
        <div class="info-item"><span>year</span><strong>${p.year}</strong></div>
        <div class="info-item"><span>role</span><strong>${p.role}</strong></div>
        <div class="info-item"><span>tools</span><strong>${p.tools.join(", ")}</strong></div>
      </div>
      <div class="body">
        ${p.body.map((para) => `<p>${para}</p>`).join("")}
      </div>
      <div class="article-end">
        <div class="end-mark">· · ·</div>
        <p>thanks for reading all the way down here</p>
        <a href="/work.html" class="btn btn-ghost btn-tiny">see more work →</a>
      </div>
    </div>`;
}

const PAGE = (document.body.dataset.page || "").toLowerCase();
const NAV_ACTIVE_BY_PAGE = {
  home:    "",
  about:   "about",
  work:    "work",
  project: "work",
  blog:    "blog",
  post:    "blog",
  contact: "contact",
};
initChrome(NAV_ACTIVE_BY_PAGE[PAGE] ?? "");

switch (PAGE) {
  case "home":    renderHome(); break;
  case "about":   renderAbout(); break;
  case "work":    renderWork(); break;
  case "blog":    renderBlog(); break;
  case "contact": renderContact(); break;
  case "post":    renderPost(); break;
  case "project": renderProject(); break;
}

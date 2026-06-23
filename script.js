/* =========================================================
   S1lent.dev — interactions
   ========================================================= */
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Reveal on scroll ---------- */
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !reduced) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  reveals.forEach(el => io.observe(el));
} else {
  reveals.forEach(el => el.classList.add('in'));
}

/* ---------- Scroll progress + nav state ---------- */
const progress = document.getElementById('scroll-progress');
const nav = document.getElementById('nav');
function onScroll() {
  const st = document.documentElement.scrollTop || document.body.scrollTop;
  const sh = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  if (progress) progress.style.width = (sh > 0 ? (st / sh) * 100 : 0) + '%';
  if (nav) nav.classList.toggle('scrolled', st > 8);
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Active nav link ---------- */
const navLinks = [...document.querySelectorAll('.nav-link')];
const sections = navLinks
  .map(l => document.querySelector(l.getAttribute('href')))
  .filter(Boolean);
if ('IntersectionObserver' in window && sections.length) {
  const sObs = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
      }
    }
  }, { threshold: 0.5, rootMargin: '-30% 0px -55% 0px' });
  sections.forEach(s => sObs.observe(s));
}

/* ---------- Spotlight hover ---------- */
function bindSpotlight(el) {
  el.addEventListener('mousemove', e => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    el.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
}
if (!reduced) document.querySelectorAll('.spot').forEach(bindSpotlight);

/* ---------- GitHub projects ---------- */
const LANG_COLORS = {
  Java: '#f89820', Kotlin: '#a97bff', TypeScript: '#3178c6', JavaScript: '#f1e05a',
  Python: '#3776ab', HTML: '#e34c26', CSS: '#563d7c', Go: '#00add8', Rust: '#dea584',
  Shell: '#89e051', 'C#': '#178600', 'C++': '#f34b7d'
};
function esc(s) {
  return String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

const grid = document.getElementById('github-projects');
const repoCountEl = document.getElementById('repo-count');

fetch('https://api.github.com/orgs/S1lent-Dev-Team/repos?sort=updated&per_page=12')
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(repos => {
    if (!Array.isArray(repos)) throw new Error('bad payload');
    const real = repos.filter(r => !r.fork);

    if (repoCountEl) {
      let n = 0;
      const target = real.length;
      const step = () => { n++; repoCountEl.textContent = n; if (n < target) setTimeout(step, 90); };
      target > 0 ? step() : (repoCountEl.textContent = '0');
    }

    if (real.length === 0) {
      grid.innerHTML = '<div class="project-card"><div class="project-desc">Noch keine öffentlichen Repositories.</div></div>';
      return;
    }

    grid.innerHTML = '';
    real.slice(0, 6).forEach(repo => {
      const card = document.createElement('article');
      card.className = 'project-card spot';
      const dot = repo.language ? (LANG_COLORS[repo.language] || 'var(--c1)') : null;
      const lang = repo.language
        ? `<span><i class="lang-dot" style="background:${dot}"></i>${esc(repo.language)}</span>` : '';
      card.innerHTML = `
        <div class="project-top">
          <i class="fas fa-folder project-folder"></i>
          <span class="project-title">${esc(repo.name)}</span>
        </div>
        <p class="project-desc">${repo.description ? esc(repo.description) : 'Keine Beschreibung'}</p>
        <div class="project-meta">
          ${lang}
          <span><i class="fas fa-star"></i> ${repo.stargazers_count || 0}</span>
          <span><i class="fas fa-code-branch"></i> ${repo.forks_count || 0}</span>
        </div>
        <a class="stretch" href="${esc(repo.html_url)}" target="_blank" rel="noopener" aria-label="${esc(repo.name)} auf GitHub"></a>
      `;
      grid.appendChild(card);
    });

    if (!reduced) grid.querySelectorAll('.spot').forEach(bindSpotlight);
  })
  .catch(() => {
    if (repoCountEl) repoCountEl.textContent = '—';
    grid.innerHTML = '<div class="project-card"><div class="project-desc">Projekte konnten nicht geladen werden. Schau direkt auf <a href="https://github.com/S1lent-Dev-Team" target="_blank" rel="noopener" style="color:var(--c1)">GitHub</a>.</div></div>';
  });

/* ---------- Burger menu ---------- */
const burger = document.getElementById('burger');
const navMenu = document.getElementById('nav-links');
function setMenu(open) {
  navMenu.classList.toggle('open', open);
  burger.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
}
if (burger && navMenu) {
  burger.addEventListener('click', () => setMenu(!navMenu.classList.contains('open')));
  navMenu.querySelectorAll('.nav-link').forEach(l => l.addEventListener('click', () => setMenu(false)));
  document.addEventListener('click', e => {
    if (!navMenu.contains(e.target) && !burger.contains(e.target)) setMenu(false);
  });
}

// --- Dezenter Matrix-Effekt ---
const canvas = document.getElementById('matrix-bg');
const ctx = canvas.getContext('2d');
let width, height, cols, drops;

function resizeMatrix() {
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width;
  canvas.height = height;
  cols = Math.floor(width / 28);
  drops = Array(cols).fill(1);
}
resizeMatrix();
window.addEventListener('resize', resizeMatrix);

function drawMatrix() {
  ctx.fillStyle = "rgba(16,18,26,0.13)"; // mehr Durchsicht
  ctx.fillRect(0, 0, width, height);
  ctx.font = "13px JetBrains Mono, monospace";
  ctx.fillStyle = "#2a5951"; // dunkler, weniger grell
  for (let i = 0; i < drops.length; i++) {
    if (Math.random() > 0.73) continue; // wenigere Buchstaben
    let text = String.fromCharCode(0x30A0 + Math.random() * 96);
    ctx.fillText(text, i * 28, drops[i] * 16);
    drops[i]++;
    if (drops[i] * 16 > height || Math.random() > 0.988) drops[i] = 0;
  }
}
setInterval(drawMatrix, 54);

// --- Projekte von GitHub Orga als Karten anzeigen ---
fetch("https://api.github.com/orgs/S1lent-Dev-Team/repos?sort=updated&per_page=6")
  .then(r => r.json())
  .then(repos => {
    const grid = document.getElementById("github-projects");
    if (!Array.isArray(repos) || repos.length === 0) {
      grid.innerHTML = '<div class="project-card">Keine Projekte gefunden.</div>';
      return;
    }
    grid.innerHTML = "";
    repos.forEach(repo => {
      if (repo.fork) return;
      const card = document.createElement("div");
      card.className = "project-card";
      card.innerHTML = `
        <div class="project-title">${repo.name}</div>
        <div class="project-desc">${repo.description ? repo.description : "<i>Keine Beschreibung</i>"}</div>
        <a href="${repo.html_url}" class="project-link" target="_blank">GitHub&nbsp;<i class="fab fa-github"></i></a>
      `;
      grid.appendChild(card);
    });
  })
  .catch(() => {
    document.getElementById("github-projects").innerHTML = '<div class="project-card">Fehler beim Laden der Projekte.</div>';
  });
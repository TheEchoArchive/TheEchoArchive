const games = [
// Dying Light 1
  { title: "Dying Light",
    platform: ["Xbox", "Steam", "PlayStation"],
    genre: ["Action", "RPG", "Adventure"],
    status: "Story Completed",
    timePlayed: "38h, 13m",
    released: "26/01/2015",
    publisher: "Techland",
    developer: "Techland",
    rating: 4,
    feedback: "Great mechanics, great story.",
    tags: ["Open World", "Story-Rich", "Zombie"],
    cover: "Images/Games/Dying Light Cover.png"
  }, 
// Dying Light The Beast
  { title: "Dying Light: The Beast",
    platform: ["Xbox", "Steam", "PlayStation"],
    genre: ["Action", "RPG", "Adventure"],
    status: "Currently Playing",
    timePlayed: "18h, 9m",
    released: "18/09/2025",
    publisher: "Techland",
    developer: "Techland",
    rating: 5,
    feedback: "Loving the game so far! Better than 2 by far. Great mechanics, great story.",
    tags: ["Open World", "Story-Rich", "Zombie"],
    cover: "Images/Games/Dying Light The Beast Cover.png"
  },
// Ale and Tale Tavern
  { title: "Ale and Tale Tavern",
    platform: ["Windows"],
    genre: ["Simulation", "Adventure", "Action", "Indie", "Casual"],
    status: "100% Completed",
    timePlayed: "24h 24m",
    released: "05/09/2024",
    publisher: "Scienart Games",
    developer: "Scienart Games",
    rating: 5,
    feedback: "Great simulation, great graphics, just great fun.",
    tags: ["3D", "Low-Poly Art", "Simulator", "Tavern Keep"],
    cover: "Images/Games/Ale and Tale Tavern.png"
  },
// Clair Obscur: Expedition 33
  { title: "Clair Obscur: Expedition 33",
    platform: ["PlayStation", "Xbox", "Windows"],
    genre: ["RPG", "Action", "Adventure"],
    status: "Currently Playing",
    timePlayed: "3h 48m",
    released: "24/04/2025",
    publisher: "Sandfall Entertainment, Sandfall S.A.S",
    developer: "Respawn Entertainment, Panic Button Games",
    rating: 5,
    feedback: "So far, top tier. Graphics, gameplay, and story splendid",
    tags: ["3D", "Story-Rich", "Great Characters"],
    cover: "Images/Games/Expedition 33.png"
  },
// Grand Theft Auto 5
  { title: "Grand Theft Auto V",
    platform: ["Windows", "Xbox", "Mac", "PlayStation"],
    genre: ["Action", "Adventure", "Open World"],
    status: "Story Completed",
    timePlayed: "2,576h 21m",
    released: "17/00/2013",
    publisher: "Rockstar Games, Rockstar North",
    developer: "Rockstar Games, Rockstar North",
    rating: 5,
    feedback: "Great story, great characters. All around fun.",
    tags: ["3D", "Theft", "Crime Lord"],
    cover: "Images/Games/Grand Theft Auto V.png"
  },
];

function renderGames(filter = {}) {
  const grid = document.getElementById("gameGrid");
  grid.innerHTML = "";

    const filtered = games.filter(game => {
        return (!filter.search || game.title.toLowerCase().includes(filter.search)) &&
            (!filter.platform || game.platform.includes(filter.platform)) &&
            (!filter.genre || game.genre.includes(filter.genre)) &&
            (!filter.status || game.status === filter.status);
    });



  filtered.forEach(game => {
    const card = document.createElement("div");
    card.className = "game-card";
    card.innerHTML = `
        <img src="${game.cover}" alt="${game.title}" />
        <div class="game-info">
            <h3>${game.title}</h3>
            <p><strong>Released:</strong> ${game.released || "TBD"}</p>
            <p><strong>Publisher:</strong> ${game.publisher || "Unknown"}</p>
            <p><strong>Developer:</strong> ${game.developer || "Unknown"}</p>
            <p><strong>Time Played:</strong> ${game.timePlayed || "—"}</p>

            <div class="rating-section">
            <div class="stars">${renderStars(game.rating || 0)}</div>
                <p class="comment">${game.feedback || ""}</p>
            </div>

            <div class="tags">
                ${Array.isArray(game.tags) ? game.tags.map(tag => `<span class="tag">${tag}</span>`).join("") : ""}
            </div>
        <br>
    <div class="status-tag ${getStatusClass(game.status)}">${game.status}</div>
  <button class="archive-btn" data-item="${encodeURIComponent(JSON.stringify(game))}">Add to Archive</button>
        </div>
    `;

    grid.appendChild(card);
  });
}

document.querySelectorAll(".filters input, .filters select").forEach(el => {
  el.addEventListener("input", () => {
    renderGames({
      search: document.getElementById("search").value.toLowerCase(),
      platform: document.getElementById("platform").value,
      genre: document.getElementById("genre").value,
      status: document.getElementById("status").value
    });
  });
});

// Handle page selection: navigate to chosen page when selected
const pageSelect = document.getElementById('page');
if (pageSelect) {
  pageSelect.addEventListener('change', (e) => {
    const val = e.target.value;
    if (val) {
      // navigate to the selected page
      window.location.href = val;
    }
  });
}

function renderStars(count) {
  const full = "★".repeat(count);
  const empty = "☆".repeat(5 - count);
  return `<span>${full}${empty}</span>`;
}


function getStatusClass(status) {
  const normalized = status.toLowerCase();
  if (normalized.includes("100%")) return "gold-completed";
  if (normalized.includes("currently playing")) return "active";
  if (normalized.includes("completed")) return "completed";
  if (normalized.includes("queued")) return "queued";
  return "default";
}




renderGames();

// Archive helpers
function getArchive() {
  try { return JSON.parse(localStorage.getItem('echo_archive') || '[]'); } catch(e){ return []; }
}

function saveArchive(list){
  localStorage.setItem('echo_archive', JSON.stringify(list));
}

function escapeHtml(str){
  return (''+str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

// Delegate click handler for archive buttons
document.getElementById('gameGrid').addEventListener('click', function(e){
  const btn = e.target.closest('.archive-btn');
  if(!btn) return;
  const data = btn.getAttribute('data-item');
  if(!data) return;
  let parsed;
  try{ parsed = JSON.parse(decodeURIComponent(data)); }catch(e){ return; }
  const title = parsed.title || '';
  const user = window.EchoAuth && window.EchoAuth.getCurrentUser && window.EchoAuth.getCurrentUser();
  const cardEl = btn.closest('.game-card');
  const cover = parsed.cover || (cardEl ? (cardEl.querySelector('img')?.getAttribute('src') || '') : '');
  const item = Object.assign({}, parsed, { cover, addedAt: new Date().toISOString(), type: 'game' });
  if(user && window.EchoAuth && window.EchoAuth.addUserArchiveItem){
    const added = window.EchoAuth.addUserArchiveItem(user.username, item);
    if(!added){ alert('Already in your archive'); return; }
    btn.textContent = 'Added';
    return;
  }
  const list = getArchive();
  if(list.find(i=>i.title === title && i.type === 'game')){ alert('Already in your archive'); return; }
  list.push(item);
  saveArchive(list);
  btn.textContent = 'Added';
});

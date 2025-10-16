const games = [
// Agent Carter
  { title: "Agent Carter",
    platform: ["Disney+"],
    genre: ["Action", "Adventure", "Detective"],
    status: "Watched",
    length: "2 Seasons",
    released: "12/07/2015",
    publisher: "",
    producer: "",
    rating: 4,
    feedback: "Season 1 - Great. Loved the intro to Jarvis <br> Season 2 - Meh. Felt a little drier than Season 1",
    cover: "Images/Shows/Agent Carter.png"
  }, 
// 9-1-1
  { title: "9-1-1",
    platform: ["Disney+", "Fox", "ABC"],
    genre: ["Action", "Adventure", "Drama"],
    status: "Watched",
    length: "8 Seasons",
    released: "15/08/2018",
    publisher: "",
    producer: "",
    rating: 5,
    feedback: "All around great show, felt new each episode.",
    cover: "Images/Shows/9-1-1.png"
  }, 
// 9-1-1: Lonestar
  { title: "9-1-1: Lone Star",
    platform: ["Disney+", "Fox", "ABC"],
    genre: ["Action", "Adventure", "Drama"],
    status: "Watched",
    length: "8 Seasons",
    released: "15/08/2018",
    publisher: "",
    producer: "",
    rating: 5,
    feedback: "All around great show, felt new each episode.",
    cover: "Images/Shows/9-1-1 Lone Star.png"
  }, 
// Eyes of Wakanda
  { title: "Eyes of Wakanda",
    platform: ["Disney+",],
    genre: ["Action", "Adventure"],
    status: "Watched",
    length: "4 Episodes",
    released: "1/08/2025",
    publisher: "",
    producer: "Todd Harris",
    rating: 5,
    feedback: "Great show! Each episode was unique and fun to watch.",
    cover: "Images/Shows/Eyes of Wakanda.png"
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
            <p><strong>Producer:</strong> ${game.producer || "Unknown"}</p>
            <p><strong>Length:</strong> ${game.length || "—"}</p>
            <p><strong>Completed On:</strong> ${game.completionDate || "—"}</p>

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
  if (normalized.includes("currently watching")) return "active";
  if (normalized.includes("watched")) return "completed";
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
  const item = Object.assign({}, parsed, { cover, addedAt: new Date().toISOString(), type: 'show' });
  if(user && window.EchoAuth && window.EchoAuth.addUserArchiveItem){
    const added = window.EchoAuth.addUserArchiveItem(user.username, item);
    if(!added){ alert('Already in your archive'); return; }
    btn.textContent = 'Added';
    return;
  }
  const list = getArchive();
  if(list.find(i=>i.title === title && i.type === 'show')){ alert('Already in your archive'); return; }
  list.push(item);
  saveArchive(list);
  btn.textContent = 'Added';
});

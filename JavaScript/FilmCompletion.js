const games = [
// A Minecraft Movie
  { title: "A Minecraft Movie",
    platform: ["Prime Video", "Apple TV+"],
    genre: ["Action", "Adventure", "Romance", "Comedy"],
    status: "",
    length: "1h 41m",
    released: "04/04/2025",
    director: "Jarred Hess",
    distrubuted_by: "Jason Momoa, Vu Bui, Torli Frans",
    rating: 0,
    feedback: "",
    cover: "Images/Films/A Minecraft Movie.png"
  }, 
// Captain America: The First Avenger
  { title: "Captain America: The First Avenger",
    platform: ["Disney+"],
    genre: ["Action", "Adventure", "Sci-Fi"],
    status: "Watched",
    length: "2h 04m",
    released: "29/06/2011",
    director: "Joe Johnston",
    distrubuted_by: "Walt Disney Studios Motion Pictures, Paramount Pictures, Universal Pictures",
    rating: 5,
    feedback: "Great film. Great combat. Great acting. Great story. Just great.",
    cover: "Images/Films/Captain America The First Avenger.png"
  }, 
// Fantastic 4: First Steps
  { title: "Fantastic 4: First Steps",
    platform: ["Disney+"],
    genre: ["Action", "Adventure", "Sci-Fi"],
    status: "Watched",
    length: "1h 54m",
    released: "24/07/2025",
    director: "Matt Shakman",
    distrubuted_by: "Walt Disney Studios Motion Pictures",
    rating: 3,
    feedback: "This film felt slow at the beginning, a little dry towards the middle, however the ending was great. ",
    cover: "Images/Films/Fantastic Four First Steps.png"
  }, 
// X-Men: First Class
  { title: "X-Men: First Class",
    platform: ["Disney+"],
    genre: ["Action", "Adventure", "Sci-Fi"],
    status: "Watched",
    length: "2h 12m",
    released: "01/06/2011",
    director: "Mathew Vaughn",
    distrubuted_by: "20th Century Studios",
    rating: 5,
    feedback: "Loved the story, the abilities and the CGI. Splendid Creation!",
    cover: "Images/Films/Xmen First Class.png"
  }, 
// X-Men Origins: Wolverine
  { title: "X-Men Origins: Wolverine",
    platform: ["Disney+"],
    genre: ["Action", "Adventure", "Sci-Fi"],
    status: "Watched",
    length: "1h 47m",
    released: "29/04/2009",
    director: "Mathew Vaughn",
    distrubuted_by: "20th Century Studios",
    rating: 5,
    feedback: "Loved the story, the abilities and the CGI. Splendid Creation!",
    cover: "Images/Films/Xmen Origins Wolverine.png"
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
            <p><strong>Director:</strong> ${game.director || "Unknown"}</p>
            <p><strong>Distrubuted By:</strong> ${game.distrubuted_by || "Unknown"}</p>
            <p><strong>Length:</strong> ${game.length || "—"}</p>

            <div class="rating-section">

            <div class="tags">
                ${Array.isArray(game.tags) ? game.tags.map(tag => `<span class="tag">${tag}</span>`).join("") : ""}
            </div>
        <br>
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

// Delegate click handler so buttons added dynamically are handled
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
  // prefer values from the original object embedded in the button
  const cover = parsed.cover || (cardEl ? (cardEl.querySelector('img')?.getAttribute('src') || '') : '');
  const item = Object.assign({}, parsed, { cover, addedAt: new Date().toISOString(), type: 'film' });
  if(user && window.EchoAuth && window.EchoAuth.addUserArchiveItem){
    const added = window.EchoAuth.addUserArchiveItem(user.username, item);
    if(!added){ alert('Already in your archive'); return; }
    btn.textContent = 'Added';
    return;
  }
  // fallback to localStorage (public to this browser)
  const list = getArchive();
  if(list.find(i=>i.title === title && i.type === 'film')){ alert('Already in your archive'); return; }
  list.push(item);
  saveArchive(list);
  btn.textContent = 'Added';
});

function qs(name){ const p = new URLSearchParams(location.search); return p.get(name); }
function escapeHtml(str){ return (''+str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }

// which user's archive to view. If ?u=username provided, show that user's archive. Otherwise show current user's archive.
const viewedUser = qs('u');
const currentUser = window.EchoAuth && window.EchoAuth.getCurrentUser && window.EchoAuth.getCurrentUser();
const owner = viewedUser ? viewedUser : (currentUser && currentUser.username);

function readArchiveForUser(username){
  try{
    if(window.EchoAuth && window.EchoAuth.getUserArchive) return window.EchoAuth.getUserArchive(username || '');
  }catch(e){}
  // fallback to shared localStorage key
  try{ return JSON.parse(localStorage.getItem('echo_archive')||'[]'); }catch(e){ return []; }
}

function setArchiveForUser(username, list){
  try{ if(window.EchoAuth && window.EchoAuth.setUserArchive){ window.EchoAuth.setUserArchive(username, list); return; } }catch(e){}
  localStorage.setItem('echo_archive', JSON.stringify(list));
}

function renderArchive(filter = {}){
  const grid = document.getElementById('archiveGrid');
  grid.innerHTML = '';
  if(!owner){ grid.innerHTML = '<p style="color:#ccc;padding:2rem;">No user specified and no active session.</p>'; return; }
  const rawList = readArchiveForUser(owner) || [];
  const header = document.querySelector('.filters h2');
  if(header) header.textContent = owner + "'s Archive";
  // apply filters
  const list = rawList.filter(item => {
    if(filter.search && !item.title.toLowerCase().includes(filter.search)) return false;
    if(filter.type && item.type !== filter.type) return false;
    if(filter.platform){
      // some items may have platform as array or string inside metadata
      const p = item.platform || item.platforms || '';
      if(Array.isArray(p)){
        if(!p.includes(filter.platform)) return false;
      } else if(p && typeof p === 'string'){
        if(!p.toLowerCase().includes(filter.platform.toLowerCase())) return false;
      } else if(filter.platform){
        return false;
      }
    }
    if(filter.genre){
      const g = item.genre || item.genres || [];
      if(Array.isArray(g)){
        if(!g.includes(filter.genre)) return false;
      } else if(g && typeof g === 'string'){
        if(!g.toLowerCase().includes(filter.genre.toLowerCase())) return false;
      } else if(filter.genre){
        return false;
      }
    }
    if(filter.status && item.status !== filter.status) return false;
    return true;
  });

  if(list.length === 0){ grid.innerHTML = '<p style="color:#ccc;padding:2rem;">No items match the selected filters.</p>'; return; }
  list.forEach((it, idx) => {
    const card = document.createElement('div');
    card.className = 'game-card';
    const canEdit = currentUser && owner && currentUser.username === owner;

    // prepare display pieces similar to index cards
    const stars = renderStars(it.rating || 0);
    const statusClass = getStatusClass(it.status || '');

    const tagsHtml = Array.isArray(it.tags) ? it.tags.map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('') : '';
    const platformText = it.platform ? (Array.isArray(it.platform) ? escapeHtml(it.platform.join(', ')) : escapeHtml(it.platform)) : '';
    const genreText = it.genre ? (Array.isArray(it.genre) ? escapeHtml(it.genre.join(', ')) : escapeHtml(it.genre)) : '';

    card.innerHTML = `
      <img src="${it.cover || 'Images/1. Logo Img.png'}" alt="${escapeHtml(it.title)}" />
      <div class="game-info">
        <h3>${escapeHtml(it.title)}</h3>
        ${it.released ? `<p><strong>Released:</strong> ${escapeHtml(it.released)}</p>` : ''}
        ${it.director ? `<p><strong>Director:</strong> ${escapeHtml(it.director)}</p>` : ''}
        ${platformText ? `<p><strong>Platform:</strong> ${platformText}</p>` : ''}
        ${genreText ? `<p><strong>Genre:</strong> ${genreText}</p>` : ''}
        ${it.length ? `<p><strong>Length:</strong> ${escapeHtml(it.length)}</p>` : ''}
        <div class="rating-section">
          <div class="stars">${stars}</div>
          ${it.feedback ? `<p class="comment">${escapeHtml(it.feedback)}</p>` : ''}
        </div>
        <div class="tags">${tagsHtml}</div>
        <br>
        <div class="status-tag ${statusClass}">${escapeHtml(it.status || '')}</div>
        <p style="margin-top:0.6rem;color:#ccc;"><strong>Added:</strong> ${new Date(it.addedAt).toLocaleString()}</p>
        <div style="margin-top:0.6rem;display:flex;gap:0.5rem;align-items:center;">
          ${canEdit ? `<button class="remove-archive" data-added="${it.addedAt}">Remove</button><button class="edit-archive" data-added="${it.addedAt}">Edit</button>` : ''}
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}

// small helpers to match index visuals
function renderStars(count) {
  const full = "\u2605".repeat(Math.max(0, Math.min(5, Number(count) || 0)));
  const empty = "\u2606".repeat(5 - full.length);
  return `${full}${empty}`;
}

function getStatusClass(status){
  const normalized = (status||'').toLowerCase();
  if (normalized.includes('currently')) return 'active';
  if (normalized.includes('watched') || normalized.includes('completed')) return 'completed';
  if (normalized.includes('queued')) return 'queued';
  if (normalized.includes('100%')) return 'gold-completed';
  return 'default';
}

document.addEventListener('click', function(e){
  const rem = e.target.closest('.remove-archive');
  if(rem){
    const added = rem.getAttribute('data-added');
    if(!added) return;
    const list = readArchiveForUser(owner) || [];
    const idx = list.findIndex(i => i.addedAt === added);
    if(idx !== -1){
      list.splice(idx,1);
      // save back to user storage
      if(window.EchoAuth && window.EchoAuth.setUserArchive && owner){
        window.EchoAuth.setUserArchive(owner, list);
      } else {
        setArchiveForUser(owner, list);
      }
      // re-render with current filters
      const currentFilter = readCurrentFilters();
      renderArchive(currentFilter);
    }
  }
  // Enter edit mode
  const editBtn = e.target.closest('.edit-archive');
  if(editBtn){
    const added = editBtn.getAttribute('data-added');
    if(!added) return;
    enterEditMode(added);
    return;
  }
  // Save edits
  const saveBtn = e.target.closest('.save-archive-edit');
  if(saveBtn){
    const added = saveBtn.getAttribute('data-added');
    if(!added) return;
    saveArchiveEdits(added);
    return;
  }
  // Cancel edits
  const cancelBtn = e.target.closest('.cancel-archive-edit');
  if(cancelBtn){
    // simply re-render to discard edits
    renderArchive(readCurrentFilters());
    return;
  }
});

function enterEditMode(addedAt){
  const list = readArchiveForUser(owner) || [];
  const idx = list.findIndex(i => i.addedAt === addedAt);
  if(idx === -1) return;
  const it = list[idx];
  // find the card in DOM
  const grid = document.getElementById('archiveGrid');
  const card = Array.from(grid.children).find(c => c.querySelector('.remove-archive')?.getAttribute('data-added') === addedAt);
  if(!card) return;
  // replace status, stars and comment with inputs
  const statusTag = card.querySelector('.status-tag');
  if(statusTag) statusTag.outerHTML = `<select class="archive-status-input"><option>Currently Playing</option><option>Watched</option><option>100% Completed</option><option>Story Completed</option><option>Queued</option></select>`;
  // stars are inside .stars element; replace with select
  const starsEl = card.querySelector('.stars');
  if(starsEl) starsEl.outerHTML = `<select class="archive-rating-input">${[0,1,2,3,4,5].map(n=>`<option value="${n}" ${n===(it.rating||0)?'selected':''}>${n}</option>`).join('')}</select>`;
  // comment paragraph
  const commentEl = card.querySelector('.comment');
  if(commentEl) commentEl.outerHTML = `<textarea class="archive-feedback-input" rows="3" style="width:100%;">${escapeHtml(it.feedback||'')}</textarea>`;
  // swap buttons to Save/Cancel (control div is the one containing buttons)
  const controlDiv = card.querySelector('div[style*="margin-top:0.6rem"]');
  if(controlDiv){
    controlDiv.innerHTML = `<button class="remove-archive" data-added="${it.addedAt}">Remove</button><button class="save-archive-edit" data-added="${it.addedAt}">Save</button><button class="cancel-archive-edit">Cancel</button>`;
  }
}

function saveArchiveEdits(addedAt){
  const list = readArchiveForUser(owner) || [];
  const idx = list.findIndex(i => i.addedAt === addedAt);
  if(idx === -1) return;
  const grid = document.getElementById('archiveGrid');
  const card = Array.from(grid.children).find(c => c.querySelector('.save-archive-edit')?.getAttribute('data-added') === addedAt);
  if(!card) return;
  const status = card.querySelector('.archive-status-input')?.value || list[idx].status;
  const rating = parseInt(card.querySelector('.archive-rating-input')?.value || list[idx].rating || 0,10);
  const feedback = card.querySelector('.archive-feedback-input')?.value || list[idx].feedback || '';
  // update list and persist
  list[idx].status = status;
  list[idx].rating = rating;
  list[idx].feedback = feedback;
  if(window.EchoAuth && window.EchoAuth.setUserArchive && owner){
    window.EchoAuth.setUserArchive(owner, list);
  } else {
    setArchiveForUser(owner, list);
  }
  // re-render
  renderArchive(readCurrentFilters());
}

document.getElementById('clearArchive')?.addEventListener('click', function(){
  if(!(currentUser && owner && currentUser.username === owner)){ alert('Only the owner can clear this archive'); return; }
  if(confirm('Clear your entire archive?')){
    if(window.EchoAuth && window.EchoAuth.setUserArchive){ window.EchoAuth.setUserArchive(owner, []); }
    else setArchiveForUser(owner, []);
    renderArchive(readCurrentFilters());
  }
});

// read filter inputs from the page
function readCurrentFilters(){
  return {
    search: document.getElementById('search')?.value.trim().toLowerCase() || '',
    type: document.getElementById('type')?.value || '',
    platform: document.getElementById('platform')?.value || '',
    genre: document.getElementById('genre')?.value || '',
    status: document.getElementById('status')?.value || ''
  };
}

// wire up filter inputs
['input','change'].forEach(evt => {
  document.querySelectorAll('.filters input, .filters select').forEach(el => {
    el.addEventListener(evt, () => {
      const f = readCurrentFilters();
      renderArchive(f);
    });
  });
});

// Handle page selection: navigate to chosen page when selected
const pageSelect = document.getElementById('page');
if (pageSelect) {
  pageSelect.addEventListener('change', (e) => {
    const val = e.target.value;
    if (val) {
      window.location.href = val;
    }
  });
}

// initial render with defaults
renderArchive();

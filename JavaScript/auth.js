// Simple client-side auth library using localStorage
// Exposes window.EchoAuth with methods: register, login, logout, getCurrentUser, requireAuth, getUserProfile, saveUserProfile

(function(){
  const STORAGE_KEY = 'echo_users_v1';
  const SESSION_KEY = 'echo_session_v1';

  // helpers
  function readUsers(){
    try{ return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch(e){ return {}; }
  }
  function writeUsers(obj){ localStorage.setItem(STORAGE_KEY, JSON.stringify(obj)); }
  function setSession(username){ localStorage.setItem(SESSION_KEY, JSON.stringify({username: username, ts: Date.now()})); }
  function clearSession(){ localStorage.removeItem(SESSION_KEY); }
  function getSession(){ try{ return JSON.parse(localStorage.getItem(SESSION_KEY)); }catch(e){return null;} }

  async function hashPassword(password, salt){
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', enc.encode(password), {name: 'PBKDF2'}, false, ['deriveBits']);
    const derived = await crypto.subtle.deriveBits({name:'PBKDF2', salt: enc.encode(salt), iterations: 100000, hash: 'SHA-256'}, key, 256);
    return Array.from(new Uint8Array(derived)).map(b=>b.toString(16).padStart(2,'0')).join('');
  }

  function makeSalt(){
    const arr = new Uint8Array(16); crypto.getRandomValues(arr); return Array.from(arr).map(b=>b.toString(16).padStart(2,'0')).join('');
  }

  async function register({username, email, password, displayName}){
    username = (username||'').trim(); email = (email||'').trim().toLowerCase();
    if(!username || !email || !password) throw new Error('username, email and password required');
    const users = readUsers();
    // ensure unique username or email
    for(const u in users){ if(u.toLowerCase()===username.toLowerCase()) throw new Error('username taken'); if(users[u].email===email) throw new Error('email taken'); }
    const salt = makeSalt();
    const hash = await hashPassword(password, salt);
    users[username] = { username, email, passwordHash: hash, salt, profile: { displayName: displayName||username, bio: '' }, created: Date.now() };
    writeUsers(users);
    setSession(username);
    window.dispatchEvent(new Event('echoauthchange'));
    return users[username];
  }

  async function login({usernameOrEmail, password}){
    usernameOrEmail = (usernameOrEmail||'').trim();
    if(!usernameOrEmail || !password) throw new Error('credentials required');
    const users = readUsers();
    // find user
    let user = null;
    for(const u in users){ if(u.toLowerCase()===usernameOrEmail.toLowerCase() || users[u].email===usernameOrEmail.toLowerCase()){ user = users[u]; break; } }
    if(!user) throw new Error('user not found');
    const hash = await hashPassword(password, user.salt);
    if(hash !== user.passwordHash) throw new Error('invalid password');
    setSession(user.username);
    window.dispatchEvent(new Event('echoauthchange'));
    return user;
  }

  function logout(){ clearSession(); window.dispatchEvent(new Event('echoauthchange')); }

  function getCurrentUser(){ const s = getSession(); if(!s || !s.username) return null; const users = readUsers(); return users[s.username] || null; }

  function requireAuth(redirectTo){ const u = getCurrentUser(); if(!u){ window.location.href = redirectTo || 'login.html'; return null; } return u; }

  function getUserProfile(username){ const users = readUsers(); if(!username) return null; return users[username] ? users[username].profile : null; }

  function saveUserProfile(username, profile){ const users = readUsers(); if(!users[username]) throw new Error('user not found'); users[username].profile = Object.assign({}, users[username].profile || {}, profile); writeUsers(users); window.dispatchEvent(new Event('echouserupdate')); }

  // Archive functions stored per-user inside the users object
  function getUserArchive(username){ const users = readUsers(); if(!users[username]) return []; return users[username].archive || []; }

  function addUserArchiveItem(username, item){ const users = readUsers(); if(!users[username]) throw new Error('user not found'); users[username].archive = users[username].archive || []; // prevent duplicates by title+type
    const exists = users[username].archive.find(i=>i.title === item.title && i.type === item.type);
    if(exists) return false;
    users[username].archive.push(item);
    writeUsers(users);
    return true;
  }

  function removeUserArchiveItem(username, title, type){ const users = readUsers(); if(!users[username] || !users[username].archive) return false; const idx = users[username].archive.findIndex(i=>i.title===title && (!type || i.type===type)); if(idx===-1) return false; users[username].archive.splice(idx,1); writeUsers(users); return true; }

  function setUserArchive(username, list){ const users = readUsers(); if(!users[username]) throw new Error('user not found'); users[username].archive = Array.isArray(list) ? list : []; writeUsers(users); }

  window.EchoAuth = { register, login, logout, getCurrentUser, requireAuth, getUserProfile, saveUserProfile,
    // archive API
    getUserArchive, addUserArchiveItem, removeUserArchiveItem, setUserArchive
  };
})();

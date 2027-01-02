function getCurrentUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.user);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function isAdmin() {
  const user = getCurrentUser();
  return user && user.role === 'admin';
}

// Customer langsung masuk tanpa username & password
function enterAsCustomer() {
  localStorage.setItem(STORAGE_KEYS.user, JSON.stringify({ name: 'Customer SEO', role: 'customer' }));
  checkAuth();
  showToast('Berhasil masuk sebagai Customer');
}

function openAdminLoginForm() {
  document.getElementById('login-select-panel').classList.add('hidden');
  document.getElementById('login-admin-panel').classList.remove('hidden');
}

function backToRoleSelect() {
  document.getElementById('login-admin-panel').classList.add('hidden');
  document.getElementById('admin-login-error').classList.add('hidden');
  document.getElementById('login-select-panel').classList.remove('hidden');
}

function applyRoleUI(user) {
  const nameEl = document.getElementById('current-user-name');
  const roleEl = document.getElementById('current-user-role');
  const avatarEl = document.getElementById('current-user-avatar');

  nameEl.textContent = user.name;
  roleEl.textContent = user.role === 'admin' ? 'Pengurus Inventaris (Admin)' : 'Peminjam (Customer)';
  avatarEl.textContent = user.role === 'admin' ? 'A' : 'C';
  avatarEl.className = user.role === 'admin'
    ? 'h-9 w-9 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-sm'
    : 'h-9 w-9 rounded-full bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold text-sm';

  const tambahBtn = document.querySelector('.nav-btn[data-nav="tambah"]');
  if (tambahBtn) {
    tambahBtn.classList.toggle('hidden', user.role !== 'admin');
  }
  const addListBtn = document.getElementById('btn-add-item-list');
  if (addListBtn) {
    addListBtn.classList.toggle('hidden', user.role !== 'admin');
  }

  const returnedCard = document.getElementById('returned-loans-card');
  if (returnedCard) {
    returnedCard.classList.toggle('hidden', user.role !== 'admin');
  }
}

function checkAuth() {
  const user = getCurrentUser();
  if (user) {
    document.getElementById('login-view').classList.add('hidden');
    document.getElementById('app-view').classList.remove('hidden');
    applyRoleUI(user);
    navigate('home');
  } else {
    document.getElementById('login-view').classList.remove('hidden');
    document.getElementById('app-view').classList.add('hidden');
    backToRoleSelect();
  }
}

// Login Admin
document.getElementById('login-admin-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const u = document.getElementById('admin-username').value.trim();
  const p = document.getElementById('admin-password').value.trim();
  const err = document.getElementById('admin-login-error');

  if (u === 'admin' && p === 'admin123') {
    err.classList.add('hidden');
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify({ name: 'Admin SEO', role: 'admin' }));
    checkAuth();
    showToast('Berhasil masuk sebagai Admin SEO');
  } else {
    err.textContent = 'Username atau password salah. Demo: admin / admin123';
    err.classList.remove('hidden');
  }
});

// Logout
document.getElementById('logout-btn').addEventListener('click', () => {
  localStorage.removeItem(STORAGE_KEYS.user);
  checkAuth();
});

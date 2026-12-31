
function checkAuth() {
  const user = localStorage.getItem(STORAGE_KEYS.user);
  if (user) {
    document.getElementById('login-view').classList.add('hidden');
    document.getElementById('app-view').classList.remove('hidden');
    document.getElementById('current-user-name').textContent = user;
    navigate('home');
  } else {
    document.getElementById('login-view').classList.remove('hidden');
    document.getElementById('app-view').classList.add('hidden');
  }
}

document.getElementById('login-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const u = document.getElementById('login-username').value.trim();
  const p = document.getElementById('login-password').value.trim();
  const err = document.getElementById('login-error');
  if (u === 'admin' && p === 'admin123') {
    err.classList.add('hidden');
    localStorage.setItem(STORAGE_KEYS.user, 'Admin SEO');
    checkAuth();
    showToast('Berhasil masuk sebagai Admin SEO');
  } else {
    err.textContent = 'Username atau password salah. Gunakan akun demo: admin / admin123';
    err.classList.remove('hidden');
  }
});

document.getElementById('demo-login-btn').addEventListener('click', () => {
  localStorage.setItem(STORAGE_KEYS.user, 'Admin SEO');
  checkAuth();
  showToast('Masuk sebagai akun demo');
});

document.getElementById('logout-btn').addEventListener('click', () => {
  localStorage.removeItem(STORAGE_KEYS.user);
  checkAuth();
});


function showToast(msg, type = 'success') {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  const colors = type === 'error'
    ? 'border-rose-500/40 bg-rose-950/90 text-rose-200'
    : 'border-emerald-500/40 bg-slate-900/95 text-emerald-300';
  el.className = `pointer-events-auto rounded-xl border ${colors} px-4 py-3 text-sm font-medium shadow-xl backdrop-blur-md fade-in flex items-center justify-between gap-3`;
  el.innerHTML = `<span>${msg}</span>`;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

let confirmCallback = null;
function showConfirm(title, message, onConfirm) {
  document.getElementById('confirm-title').textContent = title;
  document.getElementById('confirm-message').textContent = message;
  confirmCallback = onConfirm;
  document.getElementById('confirm-modal').classList.remove('hidden');
  document.getElementById('confirm-modal').classList.add('flex');
}

document.getElementById('confirm-cancel').onclick = () => {
  document.getElementById('confirm-modal').classList.add('hidden');
  document.getElementById('confirm-modal').classList.remove('flex');
  confirmCallback = null;
};

document.getElementById('confirm-ok').onclick = () => {
  if (confirmCallback) confirmCallback();
  document.getElementById('confirm-modal').classList.add('hidden');
  document.getElementById('confirm-modal').classList.remove('flex');
  confirmCallback = null;
};

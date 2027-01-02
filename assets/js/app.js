const pageMeta = {
  home: ['Dashboard', 'Ringkasan inventaris dan aktivitas peminjaman'],
  daftar: ['Daftar Barang & Paket', 'Kelola stok sound system, pencarian, dan filter'],
  detail: ['Detail Barang', 'Spesifikasi lengkap dan riwayat peminjaman barang'],
  tambah: ['Tambah / Edit Barang', 'Formulir pendataan inventaris SEO'],
  pinjam: ['Pinjam Barang', 'Catat transaksi peminjaman baru'],
  kembali: ['Jadwal Peminjaman Barang', 'Daftar jadwal barang yang sedang dipinjam'],
  about: ['About & Tim', 'Informasi prototipe sistem web_SEO_update2']
};

const sidebar = document.getElementById('sidebar');
const backdrop = document.getElementById('sidebar-backdrop');
document.getElementById('mobile-menu-btn').onclick = () => {
  sidebar.classList.toggle('-translate-x-full');
  backdrop.classList.toggle('hidden');
};
backdrop.onclick = () => {
  sidebar.classList.add('-translate-x-full');
  backdrop.classList.add('hidden');
};

document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    navigate(btn.dataset.nav);
    sidebar.classList.add('-translate-x-full');
    backdrop.classList.add('hidden');
  });
});

function navigate(page) {
  if (page === 'tambah' && !isAdmin()) {
    showToast('Akses ditolak! Hanya Admin yang dapat menambah/mengedit barang.', 'error');
    return;
  }

  document.querySelectorAll('.page-section').forEach(s => s.classList.add('hidden'));
  const target = document.getElementById(`page-${page}`);
  if (target) target.classList.remove('hidden');

  document.querySelectorAll('.nav-btn').forEach(btn => {
    const active = btn.dataset.nav === page;
    const isHidden = btn.classList.contains('hidden');
    btn.className = (active
      ? 'nav-btn w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold bg-sky-500/15 text-sky-400 border border-sky-500/20 transition'
      : 'nav-btn w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition')
      + (isHidden ? ' hidden' : '');
  });

  const [title, sub] = pageMeta[page] || ['SEO', ''];
  document.getElementById('page-title').textContent = title;
  document.getElementById('page-subtitle').textContent = sub;

  if (page === 'home') renderHome();
  if (page === 'daftar') renderItems();
  if (page === 'pinjam') renderLoanForm();
  if (page === 'kembali') renderReturns();
  updateBadges();
}

function updateBadges() {
  const activeCount = loans.filter(l => l.status === 'Dipinjam').length;
  const badge = document.getElementById('sidebar-active-loans-badge');
  badge.textContent = activeCount;
  badge.classList.toggle('hidden', activeCount === 0);
}

//RENDER FUNCTIONS 
function renderHome() {
  const totalUnits = items.reduce((s, i) => s + Number(i.total), 0);
  const availUnits = items.reduce((s, i) => s + Number(i.available), 0);
  const borrowedUnits = totalUnits - availUnits;
  const activeLoans = loans.filter(l => l.status === 'Dipinjam').length;

  document.getElementById('stat-total-items').textContent = items.length;
  document.getElementById('stat-total-units').textContent = totalUnits;
  document.getElementById('stat-available-units').textContent = availUnits;
  document.getElementById('stat-borrowed-units').textContent = borrowedUnits;
  document.getElementById('stat-active-loans').textContent = activeLoans;
  document.getElementById('stat-total-loans').textContent = loans.length;

  const tbody = document.getElementById('home-recent-loans');
  const recent = [...loans].reverse().slice(0, 5);
  if (!recent.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="px-5 py-8 text-center text-slate-500">Belum ada riwayat peminjaman.</td></tr>`;
    return;
  }
  tbody.innerHTML = recent.map(l => {
    const it = items.find(i => i.id === l.itemId);
    const badge = l.status === 'Dipinjam'
      ? '<span class="rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-300">Dipinjam</span>'
      : '<span class="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300">Kembali</span>';
    return `
      <tr class="hover:bg-slate-800/40 transition">
        <td class="px-5 py-3.5 font-medium text-white">${it ? it.name : 'Barang Dihapus'}</td>
        <td class="px-5 py-3.5 text-slate-300">${l.borrower}</td>
        <td class="px-5 py-3.5 text-slate-300">${l.venue || '-'}</td>
        <td class="px-5 py-3.5 text-slate-400">${l.date}</td>
        <td class="px-5 py-3.5">${badge}</td>
      </tr>
    `;
  }).join('');
}

function renderItems() {
  const q = document.getElementById('search-input').value.toLowerCase();
  const filter = document.getElementById('filter-status').value;
  const filtered = items.filter(i => {
    const matchText = i.name.toLowerCase().includes(q) || i.code.toLowerCase().includes(q) || i.category.toLowerCase().includes(q);
    const isBorrowed = i.available < i.total;
    const matchStatus = filter === 'all' || (filter === 'available' && i.available > 0) || (filter === 'borrowed' && isBorrowed);
    return matchText && matchStatus;
  });

  const tbody = document.getElementById('items-table-body');
  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="px-5 py-10 text-center text-slate-500">Barang tidak ditemukan.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(i => {
    const statusBadge = i.available > 0
      ? `<span class="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300">Tersedia</span>`
      : `<span class="rounded-full bg-rose-500/15 px-2.5 py-1 text-xs font-semibold text-rose-300">Habis Dipinjam</span>`;
    return `
      <tr class="hover:bg-slate-800/40 transition">
        <td class="px-5 py-4">
          <div class="font-semibold text-white">${i.name}</div>
          <div class="text-xs text-slate-400 font-mono mt-0.5">${i.code}</div>
        </td>
        <td class="px-5 py-4 text-slate-300">${i.category}</td>
        <td class="px-5 py-4">
          <span class="font-bold text-white">${i.available}</span>
          <span class="text-slate-500">/ ${i.total}</span>
        </td>
        <td class="px-5 py-4">${statusBadge}</td>
        <td class="px-5 py-4 text-right space-x-1.5 whitespace-nowrap">
          <button onclick="viewDetail('${i.id}')" class="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-sky-300 hover:bg-slate-700 transition">Detail</button>
          ${isAdmin() ? `
            <button onclick="editItem('${i.id}')" class="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition">Edit</button>
            <button onclick="deleteItem('${i.id}')" class="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 transition">Hapus</button>
          ` : ''}
        </td>
      </tr>
    `;
  }).join('');
}

document.getElementById('search-input').addEventListener('input', renderItems);
document.getElementById('filter-status').addEventListener('change', renderItems);

//DETAIL BARANG 
function viewDetail(id) {
  const it = items.find(i => i.id === id);
  if (!it) return;
  const itemLoans = loans.filter(l => l.itemId === id).reverse();
  document.getElementById('detail-content').innerHTML = `
    <div class="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-5">
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span class="text-xs font-mono text-sky-400 bg-sky-500/10 px-2.5 py-1 rounded-lg">${it.code}</span>
          <h2 class="text-2xl font-extrabold text-white mt-2">${it.name}</h2>
          <p class="text-sm text-slate-400 mt-1">${it.category} • Kondisi: <span class="text-white font-medium">${it.condition}</span></p>
        </div>
        <div class="flex gap-2">
          <button onclick="quickLoan('${it.id}')" ${it.available <= 0 ? 'disabled' : ''} class="rounded-xl bg-sky-500 disabled:opacity-40 hover:bg-sky-400 px-4 py-2 text-xs font-bold text-slate-950 transition">Pinjam Barang</button>
          ${isAdmin() ? `<button onclick="editItem('${it.id}')" class="rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 px-4 py-2 text-xs font-semibold text-white transition">Edit</button>` : ''}
        </div>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
        <div class="rounded-xl bg-slate-950 p-3.5 border border-slate-800">
          <p class="text-[11px] text-slate-400 uppercase font-semibold">Stok Tersedia</p>
          <p class="text-2xl font-extrabold text-emerald-400 mt-1">${it.available}</p>
        </div>
        <div class="rounded-xl bg-slate-950 p-3.5 border border-slate-800">
          <p class="text-[11px] text-slate-400 uppercase font-semibold">Total Unit</p>
          <p class="text-2xl font-extrabold text-white mt-1">${it.total}</p>
        </div>
        <div class="rounded-xl bg-slate-950 p-3.5 border border-slate-800 col-span-2 sm:col-span-1">
          <p class="text-[11px] text-slate-400 uppercase font-semibold">Lokasi</p>
          <p class="text-sm font-semibold text-slate-200 mt-1">${it.location || '-'}</p>
        </div>
      </div>
      <div>
        <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Keterangan / Spesifikasi</h4>
        <p class="text-sm text-slate-300 leading-relaxed">${it.desc || 'Tidak ada keterangan tambahan.'}</p>
      </div>
    </div>
    <div class="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <h3 class="text-sm font-bold text-white mb-4">Riwayat Peminjaman Barang Ini</h3>
      <div class="space-y-3">
        ${itemLoans.length ? itemLoans.map(l => `
          <div class="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold text-white">${l.borrower}</span>
              <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full ${l.status === 'Dipinjam' ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'}">${l.status}</span>
            </div>
            <p class="text-xs text-slate-400 mt-1">${l.venue || '-'} • ${l.date}</p>
            ${(l.pjName || l.pjPhone) ? `<p class="text-xs text-sky-400 mt-1">PJ: ${l.pjName || '-'} (${l.pjPhone || '-'})</p>` : ''}
            ${(l.status === 'Dipinjam' && isAdmin()) ? `<button onclick="returnLoan('${l.id}', '${it.id}')" class="mt-2.5 w-full rounded-lg bg-emerald-500/15 border border-emerald-500/30 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition">Kembalikan Sekarang</button>` : ''}
          </div>
        `).join('') : '<p class="text-xs text-slate-500">Belum pernah dipinjam.</p>'}
      </div>
    </div>
  `;
  navigate('detail');
}

//CRUD BARANG
function openAddForm() {
  if (!isAdmin()) {
    showToast('Akses ditolak! Hanya Admin yang dapat menambah barang.', 'error');
    return;
  }
  document.getElementById('form-item-heading').textContent = 'Tambah Barang Baru';
  document.getElementById('item-form').reset();
  document.getElementById('item-id').value = '';
  navigate('tambah');
}

function editItem(id) {
  if (!isAdmin()) return;
  const it = items.find(i => i.id === id);
  if (!it) return;
  document.getElementById('form-item-heading').textContent = 'Edit Data Barang';
  document.getElementById('item-id').value = it.id;
  document.getElementById('item-name').value = it.name;
  document.getElementById('item-code').value = it.code;
  document.getElementById('item-category').value = it.category;
  document.getElementById('item-total').value = it.total;
  document.getElementById('item-condition').value = it.condition;
  document.getElementById('item-location').value = it.location;
  document.getElementById('item-desc').value = it.desc;
  navigate('tambah');
}

document.getElementById('item-form').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!isAdmin()) return;
  const id = document.getElementById('item-id').value;
  const total = parseInt(document.getElementById('item-total').value, 10);
  const data = {
    name: document.getElementById('item-name').value.trim(),
    code: document.getElementById('item-code').value.trim(),
    category: document.getElementById('item-category').value,
    total,
    condition: document.getElementById('item-condition').value,
    location: document.getElementById('item-location').value.trim(),
    desc: document.getElementById('item-desc').value.trim()
  };

  if (id) {
    const idx = items.findIndex(i => i.id === id);
    const borrowed = items[idx].total - items[idx].available;
    items[idx] = { ...items[idx], ...data, available: Math.max(0, total - borrowed) };
    showToast('Data barang berhasil diperbarui');
  } else {
    items.push({ id: 'itm-' + Date.now(), ...data, available: total });
    showToast('Barang baru berhasil ditambahkan');
  }
  saveItems();
  navigate('daftar');
});

function deleteItem(id) {
  if (!isAdmin()) return;
  const hasActive = loans.some(l => l.itemId === id && l.status === 'Dipinjam');
  if (hasActive) {
    showToast('Barang sedang dipinjam, tidak bisa dihapus!', 'error');
    return;
  }
  showConfirm('Hapus Barang?', 'Data barang ini akan dihapus dari daftar inventaris.', () => {
    items = items.filter(i => i.id !== id);
    saveItems();
    renderItems();
    showToast('Barang berhasil dihapus');
  });
}

//PEMINJAMAN & PENGEMBALIAN
function renderLoanForm(preselectId = null) {
  const sel = document.getElementById('loan-item-id');
  const availableItems = items.filter(i => i.available > 0);
  if (!availableItems.length) {
    sel.innerHTML = `<option value="">Semua barang sedang habis dipinjam</option>`;
  } else {
    sel.innerHTML = availableItems.map(i =>
      `<option value="${i.id}" ${preselectId === i.id ? 'selected' : ''}>${i.name} (Tersedia: ${i.available})</option>`
    ).join('');
  }
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('loan-date').value = today;
}

function quickLoan(itemId) {
  navigate('pinjam');
  renderLoanForm(itemId);
}

document.getElementById('loan-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const itemId = document.getElementById('loan-item-id').value;
  const qty = 1;
  const it = items.find(i => i.id === itemId);
  if (!it) return showToast('Pilih barang yang tersedia', 'error');
  if (qty > it.available) return showToast(`Stok tidak cukup! Tersedia: ${it.available}`, 'error');

  it.available -= qty;
  loans.push({
    id: 'ln-' + Date.now(),
    itemId,
    qty,
    borrower: document.getElementById('loan-borrower').value.trim(),
    date: document.getElementById('loan-date').value,
    returnedDate: null,
    venue: document.getElementById('loan-venue').value.trim(),
    purpose: document.getElementById('loan-purpose').value.trim(),
    status: 'Dipinjam',
    pjName: '',
    pjPhone: ''
  });
  saveItems();
  saveLoans();
  e.target.reset();
  showToast('Peminjaman berhasil dicatat!');
  navigate('kembali');
});

function renderReturns() {
  const active = loans.filter(l => l.status === 'Dipinjam').reverse();
  const returned = loans.filter(l => l.status === 'Kembali').reverse();

  const activeBody = document.getElementById('active-loans-body');
  activeBody.innerHTML = active.length ? active.map(l => {
    const it = items.find(i => i.id === l.itemId);
    const pjInfo = (l.pjName || l.pjPhone)
      ? `<div class="text-slate-200 font-medium">${l.pjName || '-'}</div><div class="text-xs text-sky-400 font-mono">${l.pjPhone || '-'}</div>`
      : `<span class="text-xs text-slate-500 italic">Belum ditentukan</span>`;

    return `
      <tr class="hover:bg-slate-800/40 transition">
        <td class="px-5 py-4 font-semibold text-white">${it ? it.name : 'Barang Dihapus'}</td>
        <td class="px-5 py-4">
          <div class="text-slate-200">${l.borrower}</div>
          <div class="text-xs text-slate-400">${l.purpose}</div>
        </td>
        <td class="px-5 py-4 text-slate-300">${l.venue || '-'}</td>
        <td class="px-5 py-4 text-amber-300">${l.date}</td>
        <td class="px-5 py-4">${pjInfo}</td>
        <td class="px-5 py-4 text-right space-x-1.5 whitespace-nowrap">
          ${isAdmin()
            ? `
              <button onclick="openPjModal('${l.id}')" class="rounded-xl border border-sky-500/30 bg-sky-500/10 hover:bg-sky-500/20 px-3 py-1.5 text-xs font-bold text-sky-300 transition">${l.pjName ? 'Edit PJ' : '+ PJ'}</button>
              <button onclick="returnLoan('${l.id}')" class="rounded-xl bg-emerald-500 hover:bg-emerald-400 px-3.5 py-1.5 text-xs font-bold text-slate-950 transition">Kembalikan</button>
              <button onclick="cancelLoan('${l.id}')" class="rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 px-3 py-1.5 text-xs font-bold text-rose-300 transition">Hapus</button>
            `
            : `<button onclick="cancelLoan('${l.id}')" class="rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 px-3.5 py-1.5 text-xs font-bold text-rose-300 transition">Hapus</button>`
          }
        </td>
      </tr>
    `;
  }).join('') : `<tr><td colspan="6" class="px-5 py-8 text-center text-slate-500">Tidak ada barang yang sedang dipinjam.</td></tr>`;

  const retBody = document.getElementById('returned-loans-body');
  retBody.innerHTML = returned.length ? returned.map(l => {
    const it = items.find(i => i.id === l.itemId);
    return `
      <tr class="hover:bg-slate-800/40 transition">
        <td class="px-5 py-3.5 text-slate-200">${it ? it.name : 'Barang Dihapus'}</td>
        <td class="px-5 py-3.5 text-slate-300">${l.borrower}</td>
        <td class="px-5 py-3.5 text-slate-400">${l.venue || '-'}</td>
        <td class="px-5 py-3.5 text-slate-400">${l.returnedDate || '-'}</td>
        <td class="px-5 py-3.5"><span class="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300">Kembali</span></td>
      </tr>
    `;
  }).join('') : `<tr><td colspan="5" class="px-5 py-8 text-center text-slate-500">Belum ada riwayat pengembalian.</td></tr>`;
}

function returnLoan(loanId, reopenDetailItemId = null) {
  if (!isAdmin()) return;
  const ln = loans.find(l => l.id === loanId);
  if (!ln || ln.status === 'Kembali') return;
  ln.status = 'Kembali';
  ln.returnedDate = new Date().toISOString().split('T')[0];
  const it = items.find(i => i.id === ln.itemId);
  if (it) {
    it.available = Math.min(it.total, it.available + (ln.qty || 1));
  }
  saveItems();
  saveLoans();
  updateBadges();
  showToast('Barang berhasil dikembalikan & stok diperbarui!');
  if (reopenDetailItemId) viewDetail(reopenDetailItemId);
  else renderReturns();
}

function cancelLoan(loanId) {
  const ln = loans.find(l => l.id === loanId);
  if (!ln || ln.status === 'Kembali') return;

  showConfirm('Batalkan Peminjaman?', 'Data peminjaman ini akan dihapus dan stok barang akan dikembalikan.', () => {
    const it = items.find(i => i.id === ln.itemId);
    if (it) {
      it.available = Math.min(it.total, it.available + (ln.qty || 1));
    }
    loans = loans.filter(l => l.id !== loanId);
    saveItems();
    saveLoans();
    updateBadges();
    renderReturns();
    showToast('Peminjaman berhasil dibatalkan & dihapus');
  });
}

//(PJ) ACARA
function resetPjErrors() {
  document.getElementById('pj-name-error').classList.add('hidden');
  document.getElementById('pj-phone-error').classList.add('hidden');
  document.getElementById('pj-name').classList.remove('border-rose-500', 'focus:border-rose-500');
  document.getElementById('pj-phone').classList.remove('border-rose-500', 'focus:border-rose-500');
}

function openPjModal(loanId) {
  if (!isAdmin()) return;
  const ln = loans.find(l => l.id === loanId);
  if (!ln) return;
  resetPjErrors();
  document.getElementById('pj-loan-id').value = ln.id;
  document.getElementById('pj-name').value = ln.pjName || '';
  document.getElementById('pj-phone').value = ln.pjPhone || '';
  const modal = document.getElementById('pj-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closePjModal() {
  resetPjErrors();
  const modal = document.getElementById('pj-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

document.getElementById('pj-form').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!isAdmin()) return;

  resetPjErrors();
  const loanId = document.getElementById('pj-loan-id').value;
  const ln = loans.find(l => l.id === loanId);
  if (!ln) return;

  const pjNameInput = document.getElementById('pj-name');
  const pjPhoneInput = document.getElementById('pj-phone');
  const pjName = pjNameInput.value.trim();
  const pjPhone = pjPhoneInput.value.trim();

  // Validasi: Nama hanya huruf & spasi, Nomor hanya angka
  const nameValid = /^[A-Za-z\s]+$/.test(pjName);
  const phoneValid = /^[0-9]+$/.test(pjPhone);

  let hasError = false;
  if (!nameValid) {
    document.getElementById('pj-name-error').classList.remove('hidden');
    pjNameInput.classList.add('border-rose-500', 'focus:border-rose-500');
    hasError = true;
  }
  if (!phoneValid) {
    document.getElementById('pj-phone-error').classList.remove('hidden');
    pjPhoneInput.classList.add('border-rose-500', 'focus:border-rose-500');
    hasError = true;
  }

  if (hasError) {
    showToast(
      !nameValid && !phoneValid
        ? 'Nama harus menggunakan huruf dan nomor harus menggunakan angka'
        : !nameValid
          ? 'Harus menggunakan huruf'
          : 'Harus menggunakan angka',
      'error'
    );
    return;
  }

  ln.pjName = pjName;
  ln.pjPhone = pjPhone;
  saveLoans();
  closePjModal();
  renderReturns();
  showToast('Penanggung jawab acara berhasil disimpan');
});

//INIT
checkAuth();

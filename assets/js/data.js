const STORAGE_KEYS = {
  items: 'seo_items_v2',
  loans: 'seo_loans_v3',
  user: 'seo_user_v1'
};

const defaultItems = [
  { id: 'itm-1', code: 'SEO-AK-01', name: 'Paket Acara Kecil', category: 'Acara Kecil', total: 3, available: 2, condition: 'Baik', location: 'Gudang Audio Lt. 1, Rak A', desc: 'Cocok untuk rapat, diskusi, atau acara indoor kecil (2 Speaker Aktif, 1 Mixer mini, 2 Mic Wireless, kabel lengkap).' },
  { id: 'itm-2', code: 'SEO-AS-01', name: 'Paket Acara Sedang', category: 'Acara Sedang', total: 2, available: 1, condition: 'Baik', location: 'Gudang Audio Lt. 1, Area B', desc: 'Cocok untuk seminar, workshop, atau pentas skala menengah (4 Speaker Aktif, 1 Mixer 12 channel, 4 Mic Wireless, stand & kabel lengkap).' },
  { id: 'itm-3', code: 'SEO-AB-01', name: 'Paket Acara Besar', category: 'Acara Besar', total: 2, available: 2, condition: 'Baik', location: 'Gudang Audio Lt. 1, Area C', desc: 'Cocok untuk konser, seminar nasional, atau acara outdoor besar (Sound system full range, subwoofer, mixer digital, 6+ mic wireless, monitor panggung).' },
  { id: 'itm-4', code: 'SEO-AX-01', name: 'Paket Acara Khusus', category: 'Acara Khusus', total: 2, available: 2, condition: 'Baik', location: 'Gudang Audio Lt. 1', desc: 'Paket fleksibel yang dapat disesuaikan dengan kebutuhan khusus acara Anda.' }
];

const defaultLoans = [
  { id: 'ln-1', itemId: 'itm-1', qty: 1, borrower: 'UKM Musik Kampus', date: '2026-12-27', returnedDate: null, venue: 'Lapangan Parkir Barat', purpose: 'Latihan rutin & akustik malam', status: 'Dipinjam', pjName: '', pjPhone: '' },
  { id: 'ln-2', itemId: 'itm-2', qty: 1, borrower: 'BEM Fakultas Teknik', date: '2026-12-28', returnedDate: null, venue: 'Aula Utama', purpose: 'Seminar Teknologi', status: 'Dipinjam', pjName: '', pjPhone: '' }
];

function loadData(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

let items = loadData(STORAGE_KEYS.items, null);
let loans = loadData(STORAGE_KEYS.loans, null);

if (!items) {
  items = [...defaultItems];
  localStorage.setItem(STORAGE_KEYS.items, JSON.stringify(items));
}
if (!loans) {
  loans = [...defaultLoans];
  localStorage.setItem(STORAGE_KEYS.loans, JSON.stringify(loans));
}

function saveItems() { localStorage.setItem(STORAGE_KEYS.items, JSON.stringify(items)); }
function saveLoans() { localStorage.setItem(STORAGE_KEYS.loans, JSON.stringify(loans)); }

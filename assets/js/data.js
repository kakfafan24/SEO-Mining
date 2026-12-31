
const STORAGE_KEYS = {
  items: 'seo_items_v1',
  loans: 'seo_loans_v1',
  user: 'seo_user_v1'
};

const defaultItems = [
  { id: 'itm-1', code: 'SEO-MX-01', name: 'Mixer Yamaha MG12XU', category: 'Mixer', total: 2, available: 1, condition: 'Baik', location: 'Gudang Audio Lt. 1, Rak A', desc: 'Mixer analog 12 channel dengan efek SPX bawaan dan USB audio interface.' },
  { id: 'itm-2', code: 'SEO-SP-01', name: 'Speaker Aktif Huper 15 inch', category: 'Speaker', total: 4, available: 2, condition: 'Baik', location: 'Gudang Audio Lt. 1, Area B', desc: 'Speaker aktif 500W 15 inch untuk acara indoor maupun outdoor menengah.' },
  { id: 'itm-3', code: 'SEO-MC-01', name: 'Mic Wireless Shure BLX24', category: 'Microphone', total: 6, available: 4, condition: 'Baik', location: 'Lemari Mic No. 2', desc: 'Microphone wireless UHF handheld jernih, cocok untuk MC dan vokal.' },
  { id: 'itm-4', code: 'SEO-KB-01', name: 'Kabel XLR 10m', category: 'Kabel & Aksesoris', total: 10, available: 8, condition: 'Baik', location: 'Box Kabel Hitam 1', desc: 'Kabel audio balanced XLR male-to-female panjang 10 meter.' },
  { id: 'itm-5', code: 'SEO-ST-01', name: 'Stand Speaker Tripod', category: 'Kabel & Aksesoris', total: 4, available: 2, condition: 'Baik', location: 'Sudut Gudang Audio', desc: 'Stand speaker besi kokoh dengan tinggi maksimal 180 cm.' },
  { id: 'itm-6', code: 'SEO-PK-01', name: 'Paket Sound Acara Kecil', category: 'Paket Sound', total: 2, available: 2, condition: 'Baik', location: 'Gudang Audio Lt. 1', desc: 'Berisi 2 Speaker Aktif, 1 Mixer mini, 2 Mic Wireless, 2 Stand, dan kabel lengkap.' }
];

const defaultLoans = [
  { id: 'ln-1', itemId: 'itm-1', qty: 1, borrower: 'UKM Musik Kampus', date: '2026-12-27', due: '2026-12-30', returnedDate: null, purpose: 'Latihan rutin & akustik malam', status: 'Dipinjam' },
  { id: 'ln-2', itemId: 'itm-2', qty: 2, borrower: 'BEM Fakultas Teknik', date: '2026-12-28', due: '2026-12-31', returnedDate: null, purpose: 'Seminar Teknologi di Aula', status: 'Dipinjam' },
  { id: 'ln-3', itemId: 'itm-3', qty: 2, borrower: 'Himpunan Informatika', date: '2026-12-20', due: '2026-12-21', returnedDate: '2026-12-21', purpose: 'Workshop Web Development', status: 'Kembali' }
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

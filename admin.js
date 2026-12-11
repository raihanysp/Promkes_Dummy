/* =========================================================
   IMPORT VERCEL BLOB (Menggunakan IIFE Async)
   ========================================================= */
let uploadVercelBlob = null;

async function initVercelBlob() {
  try {
    const blobModule = await import('https://esm.sh/@vercel/blob@latest/client');
    uploadVercelBlob = blobModule.upload;
    console.log("Vercel Blob berhasil dimuat.");
  } catch (err) {
    console.error("Gagal memuat library Vercel:", err);
    // alert("Gagal memuat sistem upload. Periksa koneksi internet Anda.");
  }
}

// Jalankan inisialisasi
initVercelBlob();

/* =========================================================
   KONFIGURASI
   ========================================================= */
const AUTH_FILE = 'admin.json';
const SESSION_KEY = 'pkrs_admin_session';
const LEAFLET_OVERRIDE_KEY = 'pkrs_leaflets_override';
const SESSION_TIMEOUT_MS = 60 * 60 * 1000; // 1 jam

/* =========================================================
   UTIL
   ========================================================= */
function escapeHtml(v) {
  return String(v).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2, '0')).join('');
}

/* =========================================================
   LOGIN PAGE
   ========================================================= */
if (document.getElementById('loginForm')) {
  const form = document.getElementById('loginForm');
  const errEl = document.getElementById('loginError');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errEl.hidden = true;
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    try {
      const res = await fetch(AUTH_FILE, { cache: 'no-store' });
      if (!res.ok) throw new Error('File admin.json tidak ditemukan.');
      const auth = await res.json();
      const hash = await sha256(password);
      
      if (username === auth.username && hash === auth.passwordHash) {
        localStorage.setItem(SESSION_KEY, JSON.stringify({
          username, 
          displayName: auth.displayName || username, 
          loginAt: Date.now()
        }));
        window.location.replace('admin.html');
      } else {
        errEl.textContent = 'Username atau password salah.';
        errEl.hidden = false;
      }
    } catch (err) {
      errEl.textContent = 'Gagal memuat konfigurasi admin: ' + err.message;
      errEl.hidden = false;
    }
  });
}

/* =========================================================
   ADMIN PAGE
   ========================================================= */
if (document.getElementById('leafletTableBody')) {
  
  // --- Cek Sesi ---
  const session = (() => {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch { return null; }
  })();

  if (window.location.pathname.includes('admin.html')) {
    if (!session || (Date.now() - session.loginAt > SESSION_TIMEOUT_MS)) {
      localStorage.removeItem(SESSION_KEY);
      window.location.replace('/admin-login.html');
    } else {
      document.getElementById('adminName').textContent = session.displayName;
    }
  }

  document.getElementById('logoutBtn').addEventListener('click', () => {
    if (confirm('Keluar dari dashboard?')) {
      localStorage.removeItem(SESSION_KEY);
      window.location.replace('/admin-login.html');
    }
  });

  // --- State ---
  let allLeaflets = [];
  let currentRoom = 'maternal';
  
  const ROOM_MAP = {
    maternal: new Set(["05","13","14","15","16","17","18","19","20"]),
    general: new Set(["01","02","03","04","06","07","08","09","10","11","12"])
  };

  function getRoomOf(leaflet) {
    if (leaflet.room) return leaflet.room;
    const code = (leaflet.code || '').padStart(2, '0');
    if (ROOM_MAP.maternal.has(code)) return 'maternal';
    if (ROOM_MAP.general.has(code)) return 'general';
    return 'general';
  }

  function loadOverride() {
    try { return JSON.parse(localStorage.getItem(LEAFLET_OVERRIDE_KEY) || '[]'); } catch { return []; }
  }
  function saveOverride(list) { 
    localStorage.setItem(LEAFLET_OVERRIDE_KEY, JSON.stringify(list)); 
  }

  async function loadAllLeaflets() {
    try {
      const res = await fetch('/leaflets.json', { cache: 'no-store' });
      if (!res.ok) throw new Error('Gagal mengambil data leaflets.json');
      
      const base = await res.json();
      base.forEach((x, i) => { 
        x.id = 'base-' + i; 
        x.code = String(i + 1).padStart(2, '0'); 
        x._source = 'base'; 
      });
      
      const override = loadOverride().map(x => ({ ...x, _source: 'override' }));
      allLeaflets = [...base, ...override];
    } catch (error) {
      console.error(error);
      const tbody = document.getElementById('leafletTableBody');
      if(tbody) tbody.innerHTML = `<tr class="empty-row"><td colspan="5" style="color:red; padding:30px; text-align:center;">Gagal memuat data: ${error.message}</td></tr>`;
    }
  }

  // --- Render Tabel ---
  function renderTable() {
    const tbody = document.getElementById('leafletTableBody');
    const rows = allLeaflets.filter(x => getRoomOf(x) === currentRoom);
    
    if (!rows.length) {
      tbody.innerHTML = `<tr class="empty-row"><td colspan="5">Belum ada leaflet di ruang ini.</td></tr>`;
      return;
    }
    
    tbody.innerHTML = rows.map(x => `
      <tr>
        <td><img class="thumb-cell" src="${escapeHtml(x.thumb || '')}" alt="" onerror="this.style.opacity=.2"></td>
        <td><strong>${escapeHtml(x.title)}</strong><br><small style="color:#9aa5b4">${escapeHtml(x.file || '-')}</small></td>
        <td><span class="badge">${escapeHtml(x.category)}</span></td>
        <td>${x.pages || 1}</td>
        <td>
          <div class="row-actions">
            <button class="icon-btn" data-edit="${escapeHtml(x.id)}" title="Edit">✎</button>
            <button class="icon-btn danger" data-del="${escapeHtml(x.id)}" title="Hapus">🗑</button>
          </div>
        </td>
      </tr>
    `).join('');

    tbody.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => openForm(b.dataset.edit)));
    tbody.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => deleteLeaflet(b.dataset.del)));
  }

  // --- Tab Ruang ---
  document.querySelectorAll('.room-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.room-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentRoom = tab.dataset.room;
      renderTable();
    });
  });

  // --- Form Modal ---
  const modal = document.getElementById('formModal');
  const form = document.getElementById('leafletForm');
  let pendingPdfFile = null;
  let pendingThumbFile = null;

  function openForm(id = null) {
    form.reset();
    pendingPdfFile = null;
    pendingThumbFile = null;
    document.getElementById('pdfPreview').textContent = 'Belum ada file dipilih';
    document.getElementById('thumbPreview').textContent = 'Belum ada gambar dipilih';
    document.getElementById('formTitle').textContent = id ? 'Edit Leaflet' : 'Tambah Leaflet Baru';
    document.getElementById('editId').value = id || '';
    document.getElementById('fRoom').value = currentRoom;
    
    if (id) {
      const x = allLeaflets.find(l => l.id === id);
      if (x) {
        document.getElementById('fTitle').value = x.title;
        document.getElementById('fCategory').value = x.category;
        document.getElementById('fDescription').value = x.description;
        document.getElementById('fRoom').value = getRoomOf(x);
        document.getElementById('fPages').value = x.pages || 1;
        if (x.file) document.getElementById('pdfPreview').textContent = `File lama: ${x.file}`;
        if (x.thumb) document.getElementById('thumbPreview').textContent = `Gambar lama siap digunakan`;
      }
    }
    modal.hidden = false;
  }

  function closeForm() { modal.hidden = true; }

  document.getElementById('openFormBtn').addEventListener('click', () => openForm());
  document.getElementById('closeFormBtn').addEventListener('click', closeForm);
  document.getElementById('cancelFormBtn').addEventListener('click', closeForm);
  modal.addEventListener('click', e => { if (e.target.dataset.close === 'true') closeForm(); });

  document.getElementById('fPdf').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) { pendingPdfFile = null; return; }
    pendingPdfFile = file;
    document.getElementById('pdfPreview').textContent = `Dipilih: ${file.name} (${(file.size/1024/1024).toFixed(2)} MB)`;
  });

  document.getElementById('fThumb').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) { pendingThumbFile = null; return; }
    pendingThumbFile = file;
    document.getElementById('thumbPreview').textContent = `Dipilih: ${file.name}`;
  });

  // --- Submit Form ---
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Memproses Upload...';

    try {
      if (!uploadVercelBlob) throw new Error('Sistem upload belum siap. Coba refresh halaman (F5).');

      const id = document.getElementById('editId').value;
      const oldData = id ? allLeaflets.find(l => l.id === id) : null;
      
      let pdfUrl = oldData ? oldData.pdf : '';
      let pdfFileName = oldData ? oldData.file : '';
      let thumbUrl = oldData ? oldData.thumb : '';

      // 1. Upload PDF ke Vercel Blob
      if (pendingPdfFile) {
        const newBlob = await uploadVercelBlob(pendingPdfFile.name, pendingPdfFile, {
          access: 'public',
          handleUploadUrl: '/api/upload',
        });
        pdfUrl = newBlob.url;
        pdfFileName = pendingPdfFile.name;
      }

      // 2. Upload Thumbnail ke Vercel Blob
      if (pendingThumbFile) {
        const newBlob = await uploadVercelBlob(pendingThumbFile.name, pendingThumbFile, {
          access: 'public',
          handleUploadUrl: '/api/upload',
        });
        thumbUrl = newBlob.url;
      }

      // 3. Simpan ke GitHub via API jika ini data baru
      if (pdfUrl && !id) {
        try {
          const saveRes = await fetch('/api/save-data', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: document.getElementById('fTitle').value.trim(),
              category: document.getElementById('fCategory').value.trim(),
              description: document.getElementById('fDescription').value.trim(),
              pages: document.getElementById('fPages').value,
              room: document.getElementById('fRoom').value, // <--- TAMBAHKAN INI
              pdfUrl: pdfUrl,
              thumbUrl: thumbUrl
            })
          });
          if (!saveRes.ok) console.warn('Gagal update JSON ke GitHub');
        } catch (err) {
          console.error('Error save JSON:', err);
        }
      }

      // 4. Simpan ke LocalStorage (Untuk tampilan instan admin)
      const entry = {
        id: id || 'ov-' + Date.now(),
        title: document.getElementById('fTitle').value.trim(),
        category: document.getElementById('fCategory').value.trim(),
        description: document.getElementById('fDescription').value.trim(),
        room: document.getElementById('fRoom').value,
        pages: Number(document.getElementById('fPages').value) || 1,
        file: pdfFileName,
        pdf: pdfUrl,
        thumb: thumbUrl,
        _source: 'override'
      };

      const override = loadOverride();
      if (id) {
        const idx = override.findIndex(x => x.id === id);
        if (idx >= 0) override[idx] = entry;
        else override.push(entry);
      } else {
        override.push(entry);
      }
      saveOverride(override);
      closeForm();
      loadAllLeaflets().then(renderTable);
      
      alert('Upload Berhasil! Data sedang diproses ke sistem pusat (tunggu 1-2 menit untuk update di website publik).');
      
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalBtnText;
    }
  });

    // --- Hapus Leaflet ---
  async function deleteLeaflet(id) {
    if (!confirm('Hapus leaflet ini secara permanen?')) return;
    
    // Cari data leaflet yang akan dihapus
    const leafletToDelete = allLeaflets.find(x => x.id === id);
    if (!leafletToDelete) return;

    // Jika data ini memiliki link file di Vercel Blob (berawalan https://)
    if (leafletToDelete._source === 'base' || leafletToDelete.pdf.startsWith('https://')) {
      try {
        const delRes = await fetch('/api/delete-data', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            title: leafletToDelete.title,
            pdfUrl: leafletToDelete.pdf,   // <--- Tambahkan ini
            thumbUrl: leafletToDelete.thumb // <--- Tambahkan ini agar gambar cover juga terhapus
          })
        });
        
        if (!delRes.ok) {
          alert('Gagal menghapus file di server. Coba beberapa saat lagi.');
        }
      } catch (err) {
        console.error("Error hapus GitHub/Blob:", err);
      }
    }

    // Sembunyikan dari tampilan browser (localStorage)
    const override = loadOverride();
    const idx = override.findIndex(x => x.id === id);
    if (idx >= 0) { 
      override.splice(idx, 1); 
      saveOverride(override); 
    } else { 
      override.push({ id, _deleted: true }); 
      saveOverride(override); 
    }
    
    // Muat ulang tabel
    loadAllLeaflets().then(renderTable);
    alert('Leaflet berhasil dihapus. Tunggu 1-2 menit agar perubahan terlihat di website publik.');
  }
    // Sembunyikan dari tampilan browser (localStorage)
    const override = loadOverride();
    const idx = override.findIndex(x => x.id === id);
    if (idx >= 0) { 
      override.splice(idx, 1); 
      saveOverride(override); 
    } else { 
      override.push({ id, _deleted: true }); 
      saveOverride(override); 
    }
    
    // Muat ulang tabel
    loadAllLeaflets().then(renderTable);
    alert('Leaflet berhasil dihapus. Tunggu 1-2 menit agar perubahan terlihat di website publik.');
  }

  // --- Init ---
  loadAllLeaflets().then(renderTable);
}

// /* =========================================================
//    KONFIGURASI
//    ========================================================= */
// const AUTH_FILE = 'admin.json';
// const SESSION_KEY = 'pkrs_admin_session';
// const LEAFLET_OVERRIDE_KEY = 'pkrs_leaflets_override';
// const SESSION_TIMEOUT_MS = 60 * 60 * 1000; // 1 jam

// /* =========================================================
//    UTIL
//    ========================================================= */
// function escapeHtml(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
// async function sha256(text){
//   const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
//   return [...new Uint8Array(buf)].map(x=>x.toString(16).padStart(2,'0')).join('');
// }
// function fileToDataURL(file){
//   return new Promise((resolve,reject)=>{
//     const r = new FileReader();
//     r.onload = () => resolve(r.result);
//     r.onerror = reject;
//     r.readAsDataURL(file);
//   });
// }

// /* =========================================================
//    LOGIN PAGE
//    ========================================================= */
// if (document.getElementById('loginForm')) {
//   const form = document.getElementById('loginForm');
//   const errEl = document.getElementById('loginError');

//   form.addEventListener('submit', async (e) => {
//     e.preventDefault();
//     errEl.hidden = true;
//     const username = document.getElementById('username').value.trim();
//     const password = document.getElementById('password').value;

//     try {
//       const res = await fetch(AUTH_FILE, { cache: 'no-store' });
//       if (!res.ok) throw new Error('File admin.json tidak ditemukan.');
//       const auth = await res.json();

//       const hash = await sha256(password);
//       if (username === auth.username && hash === auth.passwordHash) {
//         localStorage.setItem(SESSION_KEY, JSON.stringify({
//           username,
//           displayName: auth.displayName || username,
//           loginAt: Date.now()
//         }));
//         window.location.replace('admin.html');
//       } else {
//         errEl.textContent = 'Username atau password salah.';
//         errEl.hidden = false;
//       }
//     } catch (err) {
//       errEl.textContent = 'Gagal memuat konfigurasi admin: ' + err.message;
//       errEl.hidden = false;
//     }
//   });
// }

// /* =========================================================
//    ADMIN PAGE
//    ========================================================= */
// if (document.getElementById('leafletTableBody')) {

//   // --- Cek sesi ---
//   const session = (() => {
//     try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); }
//     catch { return null; }
//   })();

//   const isAdminPage = window.location.pathname.includes('admin.html');
  
//   if (isAdminPage) {
//     if (!session || (Date.now() - session.loginAt > SESSION_TIMEOUT_MS)) {
//       localStorage.removeItem(SESSION_KEY);
//       window.location.replace('/admin-login.html');
//     } else {
//       document.getElementById('adminName').textContent = session.displayName;
//     }
//   }

//   document.getElementById('logoutBtn').addEventListener('click', () => {
//     if (confirm('Keluar dari dashboard?')) {
//       localStorage.removeItem(SESSION_KEY);
//       window.location.replace('/admin-login.html');
//     }
//   });

//   // --- State ---
//   let allLeaflets = [];
//   let currentRoom = 'maternal';

//   const ROOM_MAP = {
//     maternal: new Set(["05","13","14","15","16","17","18","19","20"]),
//     general:  new Set(["01","02","03","04","06","07","08","09","10","11","12"])
//   };

//   function getRoomOf(leaflet) {
//     if (leaflet.room) return leaflet.room;
//     const code = (leaflet.code || '').padStart(2,'0');
//     if (ROOM_MAP.maternal.has(code)) return 'maternal';
//     if (ROOM_MAP.general.has(code)) return 'general';
//     return 'general';
//   }

//   function loadOverride() {
//     try { return JSON.parse(localStorage.getItem(LEAFLET_OVERRIDE_KEY) || '[]'); }
//     catch { return []; }
//   }
//   function saveOverride(list) {
//     localStorage.setItem(LEAFLET_OVERRIDE_KEY, JSON.stringify(list));
//   }

//   async function loadAllLeaflets() {
//     try {
//       const res = await fetch('/leaflets.json', { cache: 'no-store' });
//       if (!res.ok) throw new Error('Gagal mengambil data leaflets.json');
      
//       const base = await res.json();
//       base.forEach((x, i) => {
//         x.id = 'base-' + i;
//         x.code = String(i + 1).padStart(2, '0');
//         x._source = 'base';
//       });
//       const override = loadOverride().map(x => ({ ...x, _source: 'override' }));
//       allLeaflets = [...base, ...override];
      
//     } catch (error) {
//       console.error(error);
//       const tbody = document.getElementById('leafletTableBody');
//       if(tbody) {
//         tbody.innerHTML = `<tr class="empty-row"><td colspan="5" style="color:red; padding: 30px; text-align:center;">Gagal memuat data: ${error.message}<br><br>Pastikan file <b>leaflets.json</b> sudah di-upload ke Vercel dan tidak ada masalah jaringan.</td></tr>`;
//       }
//     }
//   }

//   // --- Render tabel ---
//   function renderTable() {
//     const tbody = document.getElementById('leafletTableBody');
//     const rows = allLeaflets.filter(x => getRoomOf(x) === currentRoom);

//     if (!rows.length) {
//       tbody.innerHTML = `<tr class="empty-row"><td colspan="5">Belum ada leaflet di ruang ini. Klik "+ Tambah Leaflet".</td></tr>`;
//       return;
//     }

//     tbody.innerHTML = rows.map(x => `
//       <tr>
//         <td><img class="thumb-cell" src="${escapeHtml(x.thumb || '')}" alt="" onerror="this.style.opacity=.2"></td>
//         <td><strong>${escapeHtml(x.title)}</strong><br><small style="color:#9aa5b4">${escapeHtml(x.file || '-')}</small></td>
//         <td><span class="badge">${escapeHtml(x.category)}</span></td>
//         <td>${x.pages || 1}</td>
//         <td>
//           <div class="row-actions">
//             <button class="icon-btn" data-edit="${escapeHtml(x.id)}" title="Edit">✎</button>
//             <button class="icon-btn danger" data-del="${escapeHtml(x.id)}" title="Hapus">🗑</button>
//           </div>
//         </td>
//       </tr>
//     `).join('');

//     tbody.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => openForm(b.dataset.edit)));
//     tbody.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => deleteLeaflet(b.dataset.del)));
//   }

//   // --- Tab ruang ---
//   document.querySelectorAll('.room-tab').forEach(tab => {
//     tab.addEventListener('click', () => {
//       document.querySelectorAll('.room-tab').forEach(t => t.classList.remove('active'));
//       tab.classList.add('active');
//       currentRoom = tab.dataset.room;
//       renderTable();
//     });
//   });

//   // --- Form modal ---
//   const modal = document.getElementById('formModal');
//   const form = document.getElementById('leafletForm');
//   let pendingPdfData = null; // Menyimpan { name, base64 }
//   let pendingThumbData = null; // Menyimpan base64 gambar

//   function openForm(id = null) {
//     form.reset();
//     pendingPdfData = null;
//     pendingThumbData = null;
//     document.getElementById('pdfPreview').textContent = 'Belum ada file dipilih';
//     document.getElementById('thumbPreview').textContent = 'Belum ada gambar dipilih';
//     document.getElementById('formTitle').textContent = id ? 'Edit Leaflet' : 'Tambah Leaflet Baru';
//     document.getElementById('editId').value = id || '';
//     document.getElementById('fRoom').value = currentRoom;

//     if (id) {
//       const x = allLeaflets.find(l => l.id === id);
//       if (x) {
//         document.getElementById('fTitle').value = x.title;
//         document.getElementById('fCategory').value = x.category;
//         document.getElementById('fDescription').value = x.description;
//         document.getElementById('fRoom').value = getRoomOf(x);
//         document.getElementById('fPages').value = x.pages || 1;
        
//         // Tampilkan nama file lama jika ada
//         if (x.file) document.getElementById('pdfPreview').textContent = `File lama: ${x.file}`;
//         if (x.thumb && x.thumb.startsWith('data:')) document.getElementById('thumbPreview').textContent = `Gambar lama: (Base64)`;
//         else if (x.thumb) document.getElementById('thumbPreview').textContent = `Gambar lama: ${x.thumb}`;
//       }
//     }
//     modal.hidden = false;
//   }
//   function closeForm() { modal.hidden = true; }

//   document.getElementById('openFormBtn').addEventListener('click', () => openForm());
//   document.getElementById('closeFormBtn').addEventListener('click', closeForm);
//   document.getElementById('cancelFormBtn').addEventListener('click', closeForm);
//   modal.addEventListener('click', e => { if (e.target.dataset.close === 'true') closeForm(); });

//   // Preview & Convert File ke Base64
//   document.getElementById('fPdf').addEventListener('change', async e => {
//     const file = e.target.files[0];
//     if (!file) { pendingPdfData = null; return; }
    
//     document.getElementById('pdfPreview').textContent = `Memproses: ${file.name} (${(file.size/1024).toFixed(0)} KB)...`;
//     const base64 = await fileToDataURL(file);
    
//     pendingPdfData = { 
//       name: file.name, 
//       data: base64 
//     };
//     document.getElementById('pdfPreview').textContent = `Siap disimpan: ${file.name}`;
//   });

//   document.getElementById('fThumb').addEventListener('change', async e => {
//     const file = e.target.files[0];
//     if (!file) { pendingThumbData = null; return; }
    
//     document.getElementById('thumbPreview').textContent = `Memproses: ${file.name}...`;
//     pendingThumbData = await fileToDataURL(file);
//     document.getElementById('thumbPreview').textContent = `Siap disimpan: ${file.name}`;
//   });

//   // Submit Form
//   form.addEventListener('submit', e => {
//     e.preventDefault();
//     const id = document.getElementById('editId').value;
//     const oldData = id ? allLeaflets.find(l=>l.id===id) : null;

//     // Tentukan path file
//     const pdfPath = pendingPdfData ? pendingPdfData.data : (oldData ? oldData.pdf : '');
//     const pdfFileName = pendingPdfData ? pendingPdfData.name : (oldData ? oldData.file : '');
//     const thumbPath = pendingThumbData ? pendingThumbData : (oldData ? oldData.thumb : '');

//     const entry = {
//       id: id || 'ov-' + Date.now(),
//       title: document.getElementById('fTitle').value.trim(),
//       category: document.getElementById('fCategory').value.trim(),
//       description: document.getElementById('fDescription').value.trim(),
//       room: document.getElementById('fRoom').value,
//       pages: Number(document.getElementById('fPages').value) || 1,
//       file: pdfFileName,
//       pdf: pdfPath,
//       thumb: thumbPath,
//       _source: 'override'
//     };

//     const override = loadOverride();
//     if (id) {
//       const idx = override.findIndex(x => x.id === id);
//       if (idx >= 0) override[idx] = entry;
//       else override.push(entry);
//     } else {
//       override.push(entry);
//     }
    
//     try {
//       saveOverride(override);
//       closeForm();
//       loadAllLeaflets().then(renderTable);
//       alert('Leaflet berhasil disimpan ke Browser (localStorage).\n\nCatatan: Jika Anda ingin file fisiknya ada di folder /assets/, silakan upload manual ke GitHub.');
//     } catch (err) {
//       alert('Gagal menyimpan! Kemungkinan memori localStorage penuh karena file terlalu besar (Batas maksimal sekitar 5MB).');
//     }
//   });

//   // Hapus Leaflet
//   function deleteLeaflet(id) {
//     if (!confirm('Hapus leaflet ini?')) return;
//     const override = loadOverride();
//     const idx = override.findIndex(x => x.id === id);
//     if (idx >= 0) {
//       override.splice(idx, 1);
//       saveOverride(override);
//     } else {
//       override.push({ id, _deleted: true });
//       saveOverride(override);
//     }
//     loadAllLeaflets().then(renderTable);
//   }

//   // Init
//   loadAllLeaflets().then(renderTable);
// }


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
function escapeHtml(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
async function sha256(text){
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(x=>x.toString(16).padStart(2,'0')).join('');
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

  // --- Cek sesi ---
  const session = (() => {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); }
    catch { return null; }
  })();

  const isAdminPage = window.location.pathname.includes('admin.html');
  
  if (isAdminPage) {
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
    general:  new Set(["01","02","03","04","06","07","08","09","10","11","12"])
  };

  function getRoomOf(leaflet) {
    if (leaflet.room) return leaflet.room;
    const code = (leaflet.code || '').padStart(2,'0');
    if (ROOM_MAP.maternal.has(code)) return 'maternal';
    if (ROOM_MAP.general.has(code)) return 'general';
    return 'general';
  }

  function loadOverride() {
    try { return JSON.parse(localStorage.getItem(LEAFLET_OVERRIDE_KEY) || '[]'); }
    catch { return []; }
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
      if(tbody) {
        tbody.innerHTML = `<tr class="empty-row"><td colspan="5" style="color:red; padding: 30px; text-align:center;">Gagal memuat data: ${error.message}<br><br>Pastikan file <b>leaflets.json</b> sudah di-upload ke Vercel dan tidak ada masalah jaringan.</td></tr>`;
      }
    }
  }

  // --- Render tabel ---
  function renderTable() {
    const tbody = document.getElementById('leafletTableBody');
    const rows = allLeaflets.filter(x => getRoomOf(x) === currentRoom);

    if (!rows.length) {
      tbody.innerHTML = `<tr class="empty-row"><td colspan="5">Belum ada leaflet di ruang ini. Klik "+ Tambah Leaflet".</td></tr>`;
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

  // --- Tab ruang ---
  document.querySelectorAll('.room-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.room-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentRoom = tab.dataset.room;
      renderTable();
    });
  });

  // --- Form modal ---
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

  // Simpan File Objek (bukan Base64 lagi)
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

  // Submit Form (Upload ke Vercel Blob)
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.textContent;
    
    submitBtn.disabled = true;
    submitBtn.textContent = 'Memproses Upload...';

    try {
      const id = document.getElementById('editId').value;
      const oldData = id ? allLeaflets.find(l=>l.id===id) : null;

      let pdfUrl = oldData ? oldData.pdf : '';
      let pdfFileName = oldData ? oldData.file : '';
      let thumbUrl = oldData ? oldData.thumb : '';

      // 1. Upload PDF Baru (jika ada)
      if (pendingPdfFile) {
        const pdfFormData = new FormData();
        pdfFormData.append('file', pendingPdfFile);
        const res = await fetch('/api/upload', { method: 'POST', body: pdfFormData });
        if (!res.ok) throw new Error('Gagal upload PDF ke server');
        const data = await res.json();
        pdfUrl = data.url;
        pdfFileName = pendingPdfFile.name;
      }

      // 2. Upload Thumbnail Baru (jika ada)
      if (pendingThumbFile) {
        const thumbFormData = new FormData();
        thumbFormData.append('file', pendingThumbFile);
        const res = await fetch('/api/upload', { method: 'POST', body: thumbFormData });
        if (!res.ok) throw new Error('Gagal upload gambar ke server');
        const data = await res.json();
        thumbUrl = data.url;
      }

      // 3. Simpan Data ke LocalStorage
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
      alert('Upload Berhasil!\n\nData tersimpan di browser Anda. Jika ingin dilihat orang lain, Anda harus menambahkan data ini ke leaflets.json di GitHub.');
      
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalBtnText;
    }
  });

  // Hapus Leaflet
  function deleteLeaflet(id) {
    if (!confirm('Hapus leaflet ini?')) return;
    const override = loadOverride();
    const idx = override.findIndex(x => x.id === id);
    if (idx >= 0) {
      override.splice(idx, 1);
      saveOverride(override);
    } else {
      override.push({ id, _deleted: true });
      saveOverride(override);
    }
    loadAllLeaflets().then(renderTable);
  }

  // Init
  loadAllLeaflets().then(renderTable);
}

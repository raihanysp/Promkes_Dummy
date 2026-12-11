// const grid = document.getElementById('leafletGrid');
// const filtersEl = document.getElementById('filters');
// const searchInput = document.getElementById('searchInput');
// const resultCount = document.getElementById('resultCount');
// const emptyState = document.getElementById('emptyState');
// const modal = document.getElementById('pdfModal');
// const pdfFrame = document.getElementById('pdfFrame');
// const modalTitle = document.getElementById('modalTitle');
// const downloadLink = document.getElementById('downloadLink');
// let leaflets = [];
// let activeCategory = 'Semua';

// function escapeHtml(value){return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

// function makeFilters(){
//   const values = ['Semua', ...Array.from(new Set(leaflets.map(x=>x.category)))];
//   filtersEl.innerHTML = values.map(c=>`<button class="filter-btn ${c===activeCategory?'active':''}" type="button" data-category="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('');
//   filtersEl.querySelectorAll('button').forEach(btn=>btn.addEventListener('click',()=>{
//     activeCategory = btn.dataset.category;
//     filtersEl.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===btn));
//     render();
//   }));
// }

// function render(){
//   const q = searchInput.value.trim().toLocaleLowerCase('id');
//   const visible = leaflets.filter(x=>{
//     const matchCategory = activeCategory==='Semua' || x.category===activeCategory;
//     const matchText = `${x.title} ${x.category} ${x.description}`.toLocaleLowerCase('id').includes(q);
//     return matchCategory && matchText;
//   });
  
//   resultCount.textContent = visible.length;
//   emptyState.hidden = visible.length !== 0;
  
//   grid.innerHTML = visible.map(x=>{
//     // PERBAIKAN: Cek jika gambar kosong atau error, gunakan logo cadangan
//     const thumbSrc = (x.thumb && x.thumb.trim() !== '' && x.thumb !== 'null' && x.thumb !== 'undefined') 
//                      ? x.thumb 
//                      : 'assets/logo-pkrs.jpg'; // Gambar default jika kosong

//     return `<article class="leaflet-card">
//       <div class="card-cover"><span class="card-category">${escapeHtml(x.category)}</span><img src="${thumbSrc}" alt="Sampul leaflet ${escapeHtml(x.title)}" loading="lazy"></div>
//       <div class="card-body"><h3>${escapeHtml(x.title)}</h3><p>${escapeHtml(x.description)}</p><div class="card-meta">PDF · ${x.pages || 1} halaman</div>
//         <div class="card-actions"><button class="view-btn" type="button" data-view="${x.id}">Baca leaflet</button><a class="download-card" href="${x.pdf}" download="${escapeHtml(x.title)}.pdf" aria-label="Unduh ${escapeHtml(x.title)}" title="Unduh PDF">↓</a></div>
//       </div></article>`;
//   }).join('');
  
//   grid.querySelectorAll('[data-view]').forEach(btn=>btn.addEventListener('click',()=>openPdf(btn.dataset.view)));
// }

// function openPdf(id){
//   const item = leaflets.find(x=>x.id===id);
//   if(!item) return;
//   modalTitle.textContent = item.title;
//   pdfFrame.src = `${item.pdf}#view=FitH`;
//   downloadLink.href = item.pdf;
//   downloadLink.download = `${item.title}.pdf`;
//   modal.classList.add('open');
//   modal.setAttribute('aria-hidden','false');
//   document.body.style.overflow='hidden';
// }

// function closePdf(){
//   modal.classList.remove('open');
//   modal.setAttribute('aria-hidden','true');
//   pdfFrame.src='about:blank';
//   document.body.style.overflow='';
// }

// document.getElementById('modalClose').addEventListener('click',closePdf);
// modal.addEventListener('click',e=>{if(e.target.dataset.close==='true')closePdf();});
// document.addEventListener('keydown',e=>{if(e.key==='Escape')closePdf();});
// searchInput.addEventListener('input',render);
// document.getElementById('resetSearch').addEventListener('click',()=>{searchInput.value='';activeCategory='Semua';makeFilters();render();});
// const menuToggle=document.getElementById('menuToggle');
// const nav=document.getElementById('mainNav');
// menuToggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuToggle.setAttribute('aria-expanded',String(open));});
// nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuToggle.setAttribute('aria-expanded','false');}));
// document.getElementById('year').textContent=new Date().getFullYear();

// const LEAFLET_DATA = [];

// const roomId = document.body.dataset.room;
// const roomIds = {
//   maternal: new Set(["05","13","14","15","16","17","18","19","20"]),
//   general: new Set(["01","02","03","04","06","07","08","09","10","11","12"])
// };

// // 1. Ambil data dari JSON utama
// let baseLeaflets = LEAFLET_DATA.map((x, i) => ({ ...x, id: 'base-' + i, code: String(i + 1).padStart(2, "0"), _source: 'base' }));

// // 2. Ambil data dari Upload Admin (localStorage)
// let overrideLeaflets = [];
// try {
//   const ov = JSON.parse(localStorage.getItem('pkrs_leaflets_override') || '[]');
//   overrideLeaflets = ov.filter(x => !x._deleted && x._source === 'override');
// } catch(e) {}

// // 3. Gabungkan
// let allMerged = [...baseLeaflets, ...overrideLeaflets];

// // 4. Filter berdasarkan ruang (maternal / general)
// leaflets = allMerged.filter(x => {
//   if (!roomId) return true;
//   if (x.room) return x.room === roomId; 
//   return roomIds[roomId] && roomIds[roomId].has(x.code);
// });

// makeFilters();
// render();










const grid = document.getElementById('leafletGrid');
const filtersEl = document.getElementById('filters');
const searchInput = document.getElementById('searchInput');
const resultCount = document.getElementById('resultCount');
const emptyState = document.getElementById('emptyState');
const modal = document.getElementById('pdfModal');
const pdfFrame = document.getElementById('pdfFrame');
const modalTitle = document.getElementById('modalTitle');
const downloadLink = document.getElementById('downloadLink');
let leaflets = [];
let activeCategory = 'Semua';

function escapeHtml(value){return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

function makeFilters(){
  const values = ['Semua', ...Array.from(new Set(leaflets.map(x=>x.category)))];
  filtersEl.innerHTML = values.map(c=>`<button class="filter-btn ${c===activeCategory?'active':''}" type="button" data-category="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('');
  filtersEl.querySelectorAll('button').forEach(btn=>btn.addEventListener('click',()=>{
    activeCategory = btn.dataset.category;
    filtersEl.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===btn));
    render();
  }));
}

function render(){
  const q = searchInput.value.trim().toLocaleLowerCase('id');
  const visible = leaflets.filter(x=>{
    const matchCategory = activeCategory==='Semua' || x.category===activeCategory;
    const matchText = `${x.title} ${x.category} ${x.description}`.toLocaleLowerCase('id').includes(q);
    return matchCategory && matchText;
  });
  
  resultCount.textContent = visible.length;
  emptyState.hidden = visible.length !== 0;
  
  grid.innerHTML = visible.map(x=>{
    const thumbSrc = (x.thumb && x.thumb.trim() !== '' && x.thumb !== 'null' && x.thumb !== 'undefined') 
                     ? x.thumb 
                     : 'assets/logo-pkrs.jpg';

    return `<article class="leaflet-card">
      <div class="card-cover"><span class="card-category">${escapeHtml(x.category)}</span><img src="${thumbSrc}" alt="Sampul leaflet ${escapeHtml(x.title)}" loading="lazy"></div>
      <div class="card-body"><h3>${escapeHtml(x.title)}</h3><p>${escapeHtml(x.description)}</p><div class="card-meta">PDF · ${x.pages || 1} halaman</div>
        <div class="card-actions"><button class="view-btn" type="button" data-view="${x.id}">Baca leaflet</button><a class="download-card" href="${x.pdf}" download="${escapeHtml(x.title)}.pdf" aria-label="Unduh ${escapeHtml(x.title)}" title="Unduh PDF">↓</a></div>
      </div></article>`;
  }).join('');
  
  grid.querySelectorAll('[data-view]').forEach(btn=>btn.addEventListener('click',()=>openPdf(btn.dataset.view)));
}

// function openPdf(id){
//   const item = leaflets.find(x=>x.id===id);
//   if(!item) return;
//   modalTitle.textContent = item.title;
//   pdfFrame.src = `${item.pdf}#view=FitH`;
//   downloadLink.href = item.pdf;
//   downloadLink.download = `${item.title}.pdf`;
//   modal.classList.add('open');
//   modal.setAttribute('aria-hidden','false');
//   document.body.style.overflow='hidden';
// }

function openPdf(id) {
  // Cari data berdasarkan id
  const item = leaflets.find(x => String(x.id) === String(id));
  if(!item) {
    alert("Data leaflet tidak ditemukan.");
    return;
  }
  
  // Cek jika link PDF kosong
  if (!item.pdf || item.pdf === 'null' || item.pdf.trim() === '') {
    alert("Maaf, file PDF untuk leaflet ini tidak tersedia atau link-nya rusak.");
    return;
  }

  modalTitle.textContent = item.title;
  pdfFrame.src = `${item.pdf}#view=FitH`;
  downloadLink.href = item.pdf;
  downloadLink.download = `${item.title}.pdf`;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden','false');
  document.body.style.overflow='hidden';
}

function closePdf(){
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden','true');
  pdfFrame.src='about:blank';
  document.body.style.overflow='';
}

document.getElementById('modalClose').addEventListener('click',closePdf);
modal.addEventListener('click',e=>{if(e.target.dataset.close==='true')closePdf();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closePdf();});
searchInput.addEventListener('input',render);
document.getElementById('resetSearch').addEventListener('click',()=>{searchInput.value='';activeCategory='Semua';makeFilters();render();});
const menuToggle=document.getElementById('menuToggle');
const nav=document.getElementById('mainNav');
menuToggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuToggle.setAttribute('aria-expanded',String(open));});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuToggle.setAttribute('aria-expanded','false');}));
document.getElementById('year').textContent=new Date().getFullYear();

const roomId = document.body.dataset.room;
const roomIds = {
  maternal: new Set(["05","13","14","15","16","17","18","19","20"]),
  general:  new Set(["01","02","03","04","06","07","08","09","10","11","12"])
};

// =========================================================
// BAGIAN YANG DIPERBAIKI: AMBIL DATA DARI LEAFLETS.JSON
// =========================================================
async function loadAndRenderLeaflets() {
  try {
    // 1. Ambil data dari API/File leaflets.json
    const response = await fetch('/leaflets.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('Gagal mengambil data leaflet');
    const dataJson = await response.json();

    // 2. Ambil data dari Upload Admin (localStorage) jika ada
    let overrideLeaflets = [];
    try {
      const ov = JSON.parse(localStorage.getItem('pkrs_leaflets_override') || '[]');
      overrideLeaflets = ov.filter(x => !x._deleted && x._source === 'override');
    } catch(e) {}

    // 3. Gabungkan data JSON utama dengan data dari Admin
    let allMerged = [...dataJson, ...overrideLeaflets];

    // 4. Filter berdasarkan ruang (maternal / general)
    leaflets = allMerged.filter((x, index) => {
      if (!roomId) return true;
      
      // Jika data dari admin (punya properti room)
      if (x.room) return x.room === roomId; 
      
      // Jika data bawaan dari JSON, cek berdasarkan kode urutan array
      const code = String(index + 1).padStart(2, "0");
      return roomIds[roomId] && roomIds[roomId].has(code);
    });

    // 5. Render ke layar
    makeFilters();
    render();

  } catch (error) {
    console.error("Error Load Data:", error);
    grid.innerHTML = `<p style="text-align:center; color:red; grid-column: 1 / -1; padding: 20px;">Gagal memuat data dari server. Silakan refresh halaman.</p>`;
  }
}

// Jalankan fungsi
loadAndRenderLeaflets();

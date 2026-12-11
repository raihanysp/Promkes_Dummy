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
    // PERBAIKAN: Cek jika gambar kosong atau error, gunakan logo cadangan
    const thumbSrc = (x.thumb && x.thumb.trim() !== '' && x.thumb !== 'null' && x.thumb !== 'undefined') 
                     ? x.thumb 
                     : 'assets/logo-pkrs.jpg'; // Gambar default jika kosong

    return `<article class="leaflet-card">
      <div class="card-cover"><span class="card-category">${escapeHtml(x.category)}</span><img src="${thumbSrc}" alt="Sampul leaflet ${escapeHtml(x.title)}" loading="lazy"></div>
      <div class="card-body"><h3>${escapeHtml(x.title)}</h3><p>${escapeHtml(x.description)}</p><div class="card-meta">PDF · ${x.pages || 1} halaman</div>
        <div class="card-actions"><button class="view-btn" type="button" data-view="${x.id}">Baca leaflet</button><a class="download-card" href="${x.pdf}" download="${escapeHtml(x.title)}.pdf" aria-label="Unduh ${escapeHtml(x.title)}" title="Unduh PDF">↓</a></div>
      </div></article>`;
  }).join('');
  
  grid.querySelectorAll('[data-view]').forEach(btn=>btn.addEventListener('click',()=>openPdf(btn.dataset.view)));
}

function openPdf(id){
  const item = leaflets.find(x=>x.id===id);
  if(!item) return;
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

const LEAFLET_DATA = [{"title":"ISPA","file":"Ispa.pdf","category":"Pernapasan","description":"Informasi edukasi mengenai infeksi saluran pernapasan akut.","pdf":"assets/leaflets/01-ispa.pdf","pages":2,"thumb":"assets/thumbnails/01-cover.jpg"},{"title":"Cara Penggunaan Obat Inhaler","file":"Cara Penggunaan Obat Inhaler.pdf","category":"Pernapasan","description":"Panduan penggunaan inhaler sesuai materi leaflet.","pdf":"assets/leaflets/02-cara-penggunaan-obat-inhaler.pdf","pages":2,"thumb":"assets/thumbnails/02-cover.jpg"},{"title":"Tuberculosis (TB)","file":"Tuberculosis.pdf","category":"Infeksi","description":"Materi edukasi mengenai tuberkulosis.","pdf":"assets/leaflets/03-tuberculosis-tb.pdf","pages":2,"thumb":"assets/thumbnails/03-cover.jpg"},{"title":"Cara Memakai Masker yang Benar","file":"Cara Memakai Masker Yang Benar.pdf","category":"Pencegahan Infeksi","description":"Panduan penggunaan masker yang benar.","pdf":"assets/leaflets/04-cara-memakai-masker-yang-benar.pdf","pages":2,"thumb":"assets/thumbnails/04-cover.jpg"},{"title":"Perawatan Setelah Operasi Caesar","file":"LEAFLET PERAWATAN SETELAH OPERASI CAESAR.pdf","category":"Perawatan","description":"Materi edukasi perawatan setelah operasi caesar.","pdf":"assets/leaflets/05-perawatan-pasca-operasi-sesar.pdf","pages":2,"thumb":"assets/thumbnails/05-cover.jpg"},{"title":"Infeksi Saluran Kemih (ISK)","file":"Leaflet ISK.pdf","category":"Infeksi","description":"Informasi edukasi mengenai infeksi saluran kemih.","pdf":"assets/leaflets/06-infeksi-saluran-kemih-isk.pdf","pages":2,"thumb":"assets/thumbnails/06-cover.jpg"},{"title":"Etika Batuk dan Bersin","file":"Etika Batuk dan Bersin.pdf","category":"Pencegahan Infeksi","description":"Edukasi etika batuk dan bersin untuk mencegah penularan.","pdf":"assets/leaflets/07-etika-batuk-dan-bersin.pdf","pages":2,"thumb":"assets/thumbnails/07-cover.jpg"},{"title":"Pentingnya Cuci Tangan","file":"Pentingnya Cuci Tangan.pdf","category":"Pencegahan Infeksi","description":"Edukasi kebersihan tangan.","pdf":"assets/leaflets/08-pentingnya-cuci-tangan.pdf","pages":2,"thumb":"assets/thumbnails/08-cover.jpg"},{"title":"Hipertensi","file":"Hipertensi.pdf","category":"Penyakit Tidak Menular","description":"Informasi edukasi mengenai tekanan darah tinggi.","pdf":"assets/leaflets/09-hipertensi.pdf","pages":2,"thumb":"assets/thumbnails/09-cover.jpg"},{"title":"Manajemen Nyeri pada Pasien di Rumah Sakit","file":"Manajemen Nyeri Pada Pasien di Rumah Sakit.pdf","category":"Perawatan","description":"Materi edukasi tentang manajemen nyeri di rumah sakit.","pdf":"assets/leaflets/10-manajemen-nyeri-pada-pasien-di-rumah-sakit.pdf","pages":2,"thumb":"assets/thumbnails/10-cover.jpg"},{"title":"Dispepsia","file":"Dispepsia.pdf","category":"Pencernaan","description":"Informasi edukasi mengenai dispepsia.","pdf":"assets/leaflets/11-dispepsia.pdf","pages":2,"thumb":"assets/thumbnails/11-cover.jpg"},{"title":"Gastroenteritis","file":"Gastroenteritis.pdf","category":"Pencernaan","description":"Informasi edukasi mengenai gastroenteritis.","pdf":"assets/leaflets/12-gastroenteritis.pdf","pages":2,"thumb":"assets/thumbnails/12-cover.jpg"},{"title":"Teknik Menyusui Yang Benar","file":"Teknik Menyusui Yang Benar.pdf","category":"ASI & Menyusui","description":"Materi edukasi mengenai teknik menyusui yang benar.","pdf":"assets/leaflets/13-teknik-menyusui-yang-benar.pdf","pages":2,"thumb":"assets/thumbnails/13-cover.jpg"},{"title":"Sulosio Plasenta","file":"Sulosio Plasenta.pdf","category":"Kehamilan & Persalinan","description":"Materi edukasi mengenai sulosio plasenta.","pdf":"assets/leaflets/14-sulosio-plasenta.pdf","pages":1,"thumb":"assets/thumbnails/14-cover.jpg"},{"title":"KB Pasca Persalinan","file":"KB Pasca Persalinan.pdf","category":"Keluarga Berencana","description":"Materi edukasi mengenai keluarga berencana setelah persalinan.","pdf":"assets/leaflets/15-kb-pasca-persalinan.pdf","pages":2,"thumb":"assets/thumbnails/15-cover.jpg"},{"title":"KB IUD","file":"KB IUD.pdf","category":"Keluarga Berencana","description":"Materi edukasi mengenai metode kontrasepsi IUD.","pdf":"assets/leaflets/16-kb-iud.pdf","pages":1,"thumb":"assets/thumbnails/16-cover.jpg"},{"title":"Hemorgrafk Post Partum","file":"Hemorgrafk Post Partum.pdf","category":"Kehamilan & Persalinan","description":"Materi edukasi mengenai hemorgrafk post partum.","pdf":"assets/leaflets/17-hemorgrafk-post-partum.pdf","pages":1,"thumb":"assets/thumbnails/17-cover.jpg"},{"title":"Bay Kuning","file":"Bay Kuning.pdf","category":"Kesehatan Bayi","description":"Materi edukasi mengenai kondisi bayi kuning.","pdf":"assets/leaflets/18-bay-kuning.pdf","pages":2,"thumb":"assets/thumbnails/18-cover.jpg"},{"title":"ASI","file":"ASI.pdf","category":"ASI & Menyusui","description":"Materi edukasi mengenai ASI.","pdf":"assets/leaflets/19-asi.pdf","pages":2,"thumb":"assets/thumbnails/19-cover.jpg"},{"title":"Abortus dan Jenis-jenisnya","file":"Abortus dan Jenis-jenisnya.pdf","category":"Kehamilan & Persalinan","description":"Materi edukasi mengenai abortus dan jenis-jenisnya.","pdf":"assets/leaflets/20-abortus-dan-jenis-jenisnya.pdf","pages":1,"thumb":"assets/thumbnails/20-cover.jpg"}];

const roomId = document.body.dataset.room;
const roomIds = {
  maternal: new Set(["05","13","14","15","16","17","18","19","20"]),
  general: new Set(["01","02","03","04","06","07","08","09","10","11","12"])
};

// 1. Ambil data dari JSON utama
let baseLeaflets = LEAFLET_DATA.map((x, i) => ({ ...x, id: 'base-' + i, code: String(i + 1).padStart(2, "0"), _source: 'base' }));

// 2. Ambil data dari Upload Admin (localStorage)
let overrideLeaflets = [];
try {
  const ov = JSON.parse(localStorage.getItem('pkrs_leaflets_override') || '[]');
  overrideLeaflets = ov.filter(x => !x._deleted && x._source === 'override');
} catch(e) {}

// 3. Gabungkan
let allMerged = [...baseLeaflets, ...overrideLeaflets];

// 4. Filter berdasarkan ruang (maternal / general)
leaflets = allMerged.filter(x => {
  if (!roomId) return true;
  if (x.room) return x.room === roomId; 
  return roomIds[roomId] && roomIds[roomId].has(x.code);
});

makeFilters();
render();

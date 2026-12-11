export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { title, category, description, pdfUrl, thumbUrl, pages } = req.body;
  
  // Konfigurasi GitHub (Pastikan GITHUB_TOKEN sudah ada di Vercel)
  const GITHUB_TOKEN = process.env.GITHUB_TOKEN; 
  const REPO_OWNER = 'raihanysp'; 
  const REPO_NAME = 'Promkes_Dummy';
  const FILE_PATH = 'leaflets.json';

  try {
    // 1. Ambil data leaflets.json saat ini dari GitHub
    const getRes = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${FILE_PATH}`, {
      headers: { Authorization: `Bearer ${GITHUB_TOKEN}` }
    });
    
    if (!getRes.ok) throw new Error('Gagal mengambil data dari GitHub');
    const fileData = await getRes.json();
    
    // Decode konten dari Base64
    const currentContent = JSON.parse(Buffer.from(fileData.content, 'base64').toString('utf-8'));
    const currentSha = fileData.sha;

    // 2. Tambahkan data baru
    currentContent.push({
      title, 
      category, 
      description, 
      pages: Number(pages) || 1,
      pdf: pdfUrl, 
      thumb: thumbUrl, 
      file: pdfUrl.split('/').pop() // Ambil nama file dari URL
    });

    // 3. Kirim update ke GitHub
    const putRes = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${FILE_PATH}`, {
      method: 'PUT',
      headers: { 
        Authorization: `Bearer ${GITHUB_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message: `Add leaflet: ${title}`,
        content: Buffer.from(JSON.stringify(currentContent, null, 2)).toString('base64'),
        sha: currentSha
      })
    });

    if (putRes.ok) res.status(200).json({ success: true });
    else throw new Error('Gagal update GitHub');

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
}

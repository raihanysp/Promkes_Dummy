export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { title } = req.body; // Kita gunakan judul sebagai patokan untuk menghapus
  
  const GITHUB_TOKEN = process.env.GITHUB_TOKEN; 
  const REPO_OWNER = 'raihanysp'; 
  const REPO_NAME = 'Promkes_Dummy';
  const FILE_PATH = 'leaflets.json';

  try {
    // 1. Ambil data terbaru dari GitHub
    const getRes = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${FILE_PATH}`, {
      headers: { Authorization: `Bearer ${GITHUB_TOKEN}` }
    });
    
    if (!getRes.ok) throw new Error('Gagal mengambil data dari GitHub');
    const fileData = await getRes.json();
    let currentContent = JSON.parse(Buffer.from(fileData.content, 'base64').toString('utf-8'));
    const currentSha = fileData.sha;

    // 2. Filter (Buang data yang judulnya cocok dengan yang mau dihapus)
    const newContent = currentContent.filter(item => item.title !== title);

    // 3. Kirim perubahan ke GitHub
    const putRes = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${FILE_PATH}`, {
      method: 'PUT',
      headers: { 
        Authorization: `Bearer ${GITHUB_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message: `Delete leaflet: ${title}`,
        content: Buffer.from(JSON.stringify(newContent, null, 2)).toString('base64'),
        sha: currentSha
      })
    });

    if (putRes.ok) res.status(200).json({ success: true });
    else throw new Error('Gagal update GitHub');

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
}delete-data.js

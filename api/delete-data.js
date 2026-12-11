export default async function handler(req, res) {
  // Hanya izinkan POST
  if (req.method !== 'POST') return res.status(405).end();

  let titleToDelete = "";

  try {
    // Parsing body jika req.body kosong (Vercel terkadang tidak otomatis mem-parsing)
    if (req.body && req.body.title) {
      titleToDelete = req.body.title;
    } else {
      // Jika body kosong, kita coba baca manual
      const buffers = [];
      for await (const chunk of req) {
        buffers.push(chunk);
      }
      const data = Buffer.concat(buffers).toString();
      const parsed = JSON.parse(data);
      titleToDelete = parsed.title;
    }
  } catch (error) {
    return res.status(400).json({ error: 'Format request tidak valid' });
  }

  if (!titleToDelete) {
    return res.status(400).json({ error: 'Judul leaflet tidak ditemukan di request' });
  }
  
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
    let currentContent = JSON.parse(Buffer.from(fileData.content, 'base64').toString('utf-8'));
    const currentSha = fileData.sha;

    // 2. Filter data (Buang data yang judulnya cocok dengan yang mau dihapus)
    const newContent = currentContent.filter(item => item.title !== titleToDelete);

    // Jika tidak ada yang berubah (judul tidak ditemukan)
    if (newContent.length === currentContent.length) {
      return res.status(404).json({ error: 'Data leaflet tidak ditemukan di JSON' });
    }

    // 3. Kirim update ke GitHub (menghapus data)
    const putRes = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${FILE_PATH}`, {
      method: 'PUT',
      headers: { 
        Authorization: `Bearer ${GITHUB_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message: `Delete leaflet: ${titleToDelete}`,
        content: Buffer.from(JSON.stringify(newContent, null, 2)).toString('base64'),
        sha: currentSha
      })
    });

    if (putRes.ok) {
      res.status(200).json({ success: true });
    } else {
      throw new Error('Gagal update GitHub');
    }

  } catch (error) {
    console.error("Delete API Error:", error);
    res.status(500).json({ error: error.message });
  }
}

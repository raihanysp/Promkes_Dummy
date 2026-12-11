export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { title, category, description, pdfUrl, thumbUrl, pages } = req.body;
  
  const GITHUB_TOKEN = process.env.GITHUB_TOKEN; 
  const REPO_OWNER = 'raihanysp'; 
  const REPO_NAME = 'Promkes_Dummy';
  const FILE_PATH = 'leaflets.json';

  if (!pdfUrl) {
    return res.status(400).json({ error: 'URL PDF tidak boleh kosong' });
  }

  try {
    // 1. Ambil data leaflets.json saat ini
    const getRes = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${FILE_PATH}`, {
      headers: { Authorization: `Bearer ${GITHUB_TOKEN}` }
    });
    
    if (!getRes.ok) throw new Error('Gagal mengambil data dari GitHub');
    const fileData = await getRes.json();
    
    const currentContent = JSON.parse(Buffer.from(fileData.content, 'base64').toString('utf-8'));
    const currentSha = fileData.sha;

    const newEntry = {
      title: title || "Tanpa Judul",
      category: category || "Umum",
      description: description || "-",
      pages: Number(pages) || 1,
      room: req.body.room, // <-- TAMBAHKAN INI
      pdf: pdfUrl, 
      thumb: thumbUrl || "assets/logo-pkrs.jpg", 
      file: "uploaded.pdf"
    };

    currentContent.push(newEntry);

    // 3. Kirim update ke GitHub
    const putRes = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${FILE_PATH}`, {
      method: 'PUT',
      headers: { 
        Authorization: `Bearer ${GITHUB_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message: `Add leaflet: ${newEntry.title}`,
        content: Buffer.from(JSON.stringify(currentContent, null, 2)).toString('base64'),
        sha: currentSha
      })
    });

    if (putRes.ok) {
      res.status(200).json({ success: true });
    } else {
      throw new Error('Gagal update GitHub');
    }

  } catch (error) {
    console.error("GitHub API Error:", error);
    res.status(500).json({ error: error.message });
  }
}

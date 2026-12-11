import { del } from '@vercel/blob';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  let titleToDelete = "";
  let pdfUrlToDelete = "";

  try {
    if (req.body && req.body.title) {
      titleToDelete = req.body.title;
      pdfUrlToDelete = req.body.pdfUrl;
    } else {
      const buffers = [];
      for await (const chunk of req) {
        buffers.push(chunk);
      }
      const data = Buffer.concat(buffers).toString();
      const parsed = JSON.parse(data);
      titleToDelete = parsed.title;
      pdfUrlToDelete = parsed.pdfUrl;
    }
  } catch (error) {
    return res.status(400).json({ error: 'Format request tidak valid' });
  }

  if (!titleToDelete) return res.status(400).json({ error: 'Judul tidak ditemukan' });
  
  const GITHUB_TOKEN = process.env.GITHUB_TOKEN; 
  const REPO_OWNER = 'raihanysp'; 
  const REPO_NAME = 'Promkes_Dummy';
  const FILE_PATH = 'leaflets.json';

  try {
    // 1. Hapus file fisik di Vercel Blob (jika URL-nya ada)
    if (pdfUrlToDelete) {
      try {
        await del(pdfUrlToDelete, { token: process.env.BLOB_READ_WRITE_TOKEN });
      } catch (blobErr) {
        console.warn("Gagal hapus di Blob (mungkin file sudah tidak ada):", blobErr.message);
      }
    }

    // 2. Ambil data leaflets.json dari GitHub
    const getRes = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${FILE_PATH}`, {
      headers: { Authorization: `Bearer ${GITHUB_TOKEN}` }
    });
    
    if (!getRes.ok) throw new Error('Gagal mengambil data dari GitHub');
    const fileData = await getRes.json();
    
    let currentContent = JSON.parse(Buffer.from(fileData.content, 'base64').toString('utf-8'));
    const currentSha = fileData.sha;

    // 3. Buang data yang judulnya cocok
    const newContent = currentContent.filter(item => item.title !== titleToDelete);

    if (newContent.length === currentContent.length) {
      return res.status(404).json({ error: 'Data leaflet tidak ditemukan di JSON' });
    }

    // 4. Kirim update ke GitHub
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

    if (putRes.ok) res.status(200).json({ success: true });
    else throw new Error('Gagal update GitHub');

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
}

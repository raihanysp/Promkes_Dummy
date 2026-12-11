import { put } from '@vercel/blob';

export const config = {
  api: {
    bodyParser: false, // Wajib agar Vercel bisa membaca FormData
  },
};

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const token = process.env.BLOB_READ_WRITE_TOKEN;
    if (!token) {
      throw new Error("Token BLOB_READ_WRITE_TOKEN belum disetting di Vercel.");
    }

    // 1. Ambil file dari FormData
    const form = await request.formData();
    const file = form.get('file');

    if (!file) {
      return response.status(400).json({ error: 'File tidak ditemukan' });
    }

    // 2. Upload ke Vercel Blob
    const blob = await put(file.name, file, {
      access: 'public',
      token: token,
      addRandomSuffix: true, 
    });

    // 3. Kembalikan URL ke admin.js
    return response.status(200).json({ url: blob.url });
    
  } catch (error) {
    console.error("Upload Error:", error);
    return response.status(500).json({ error: error.message || 'Gagal mengunggah file' });
  }
}

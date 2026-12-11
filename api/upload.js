import { put } from '@vercel/blob';

// Konfigurasi wajib agar Vercel tidak memblokir pengiriman file
export const config = {
  api: {
    bodyParser: false,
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

    // 1. Ambil file yang dikirim dari admin.js
    const form = await request.formData();
    const file = form.get('file');

    if (!file) {
      return response.status(400).json({ error: 'File tidak ditemukan' });
    }

    // 2. Upload ke Vercel Blob
    // Kita menggunakan "File" dari formData langsung
    const blob = await put(file.name, file, {
      access: 'public',
      token: token,
      addRandomSuffix: true, // Agar nama file tidak bentrok jika ada yang sama
    });

    // 3. Kembalikan URL ke admin.js
    return response.status(200).json({ url: blob.url });
    
  } catch (error) {
    console.error("Error Detail:", error);
    return response.status(500).json({ error: error.message });
  }
}

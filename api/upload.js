import { put } from '@vercel/blob';

export const config = {
  api: {
    bodyParser: false, // Wajib agar Vercel tidak memproses body FormData secara default
  },
};

export default async function handler(request, response) {
  // Hanya izinkan POST
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Ambil token dari Environment Variables Vercel
    const token = process.env.BLOB_READ_WRITE_TOKEN;

    if (!token) {
      throw new Error("Token BLOB_READ_WRITE_TOKEN tidak ditemukan di Environment Variables Vercel.");
    }

    const form = await request.formData();
    const file = form.get('file');

    if (!file) {
      return response.status(400).json({ error: 'File tidak ditemukan di FormData' });
    }

    // Unggah ke Vercel Blob
    const blob = await put(file.name, file, {
      access: 'public',
      token: token,
      addRandomSuffix: true, // Mencegah nama file bentrok
    });

    // Kembalikan URL ke frontend
    return response.status(200).json({ url: blob.url });
    
  } catch (error) {
    console.error("Upload Error:", error);
    return response.status(500).json({ error: error.message || 'Terjadi kesalahan pada server' });
  }
}

import { put } from '@vercel/blob';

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
    // Vercel Blob membutuhkan token yang sudah Anda buat tadi
    const token = process.env.BLOB_READ_WRITE_TOKEN;
    
    // Dalam Vercel Edge/Serverless Functions murni, membaca file formData sedikit berbeda
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file) {
      return response.status(400).json({ error: 'File tidak ditemukan' });
    }

    const blob = await put(file.name, file, {
      access: 'public',
      token: token,
      addRandomSuffix: true,
    });

    return response.status(200).json({ url: blob.url });
  } catch (error) {
    console.error(error);
    return response.status(500).json({ error: 'Gagal mengunggah file' });
  }
}

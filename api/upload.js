// import { handleUpload } from '@vercel/blob/client';

// export default async function handler(request, response) {
//   try {
//     const jsonResponse = await handleUpload({
//       body: request.body,
//       request,
//       onBeforeGenerateToken: async (pathname) => {
//         return {
//           allowedContentTypes: ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'],
//           addRandomSuffix: true,
//         };
//       },
//       onUploadCompleted: async ({ blob }) => {
//         console.log('Upload selesai:', blob.url);
//       },
//     });
//     return response.status(200).json(jsonResponse);
//   } catch (error) {
//     console.error(error);
//     return response.status(400).json({ error: error.message });
//   }
// }






import { put } from '@vercel/blob';

// Wajib ditambahkan agar Vercel bisa menerima file (FormData)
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
    // 1. Ambil token dari Environment Variable Vercel
    const token = process.env.BLOB_READ_WRITE_TOKEN;
    if (!token) throw new Error("Token BLOB_READ_WRITE_TOKEN belum disetting.");

    // 2. Baca file dari form data
    const form = await request.formData();
    const file = form.get('file');

    if (!file) {
      return response.status(400).json({ error: 'File tidak ditemukan' });
    }

    // 3. Upload file menggunakan put (Sesuai dokumentasi Vercel)
    const blob = await put(file.name, file, {
      access: 'public',
      token: token,
      addRandomSuffix: true,
    });

    // 4. Kembalikan URL file ke admin.js
    return response.status(200).json({ url: blob.url });
    
  } catch (error) {
    console.error(error);
    return response.status(500).json({ error: error.message || 'Gagal upload' });
  }
}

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

// Wajib agar Vercel bisa membaca FormData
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
    if (!token) throw new Error("Token BLOB_READ_WRITE_TOKEN belum ada di Vercel.");

    // Ambil file dari FormData
    const form = await request.formData();
    const file = form.get('file');

    if (!file) {
      return response.status(400).json({ error: 'File tidak ditemukan' });
    }

    // Upload menggunakan put
    const blob = await put(file.name, file, {
      access: 'public',
      token: token,
      addRandomSuffix: true, 
    });

    // Kembalikan URL ke admin.js
    return response.status(200).json({ url: blob.url });
    
  } catch (error) {
    console.error("Upload Error:", error);
    return response.status(500).json({ error: error.message || 'Gagal mengunggah file' });
  }
}

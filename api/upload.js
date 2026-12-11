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



import { handleUpload } from '@vercel/blob/client';

export default async function handler(request, response) {
  // Hanya izinkan method POST
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Gunakan request.body yang sudah di-parse otomatis oleh Vercel (gaya Node.js)
    // JANGAN gunakan request.json()
    const body = request.body;

    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        return {
          allowedContentTypes: ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'],
          addRandomSuffix: true,
        };
      },
      onUploadCompleted: async ({ blob }) => {
        console.log('Upload selesai:', blob.url);
      },
    });

    return response.status(200).json(jsonResponse);
  } catch (error) {
    console.error('Error di API:', error);
    return response.status(400).json({ error: error.message });
  }
}

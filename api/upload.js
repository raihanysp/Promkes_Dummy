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
  try {
    // Vercel secara otomatis akan mem-parsing body JSON jika bodyParser tidak dimatikan
    const body = await request.json();
    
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

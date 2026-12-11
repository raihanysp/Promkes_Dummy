
import { handleUpload } from '@vercel/blob/client';

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    return response.status(405).json({
      error: 'Method not allowed'
    });
  }

  try {
    // Pastikan token Blob tersedia di server
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      throw new Error('BLOB_READ_WRITE_TOKEN tidak ditemukan');
    }

    const jsonResponse = await handleUpload({
      body: request.body,
      request,

      onBeforeGenerateToken: async (pathname) => {
        console.log('Membuat token:', pathname);

        return {
          allowedContentTypes: [
            'application/pdf',
            'image/jpeg',
            'image/png',
            'image/webp'
          ],
          addRandomSuffix: true
        };
      },

      onUploadCompleted: async ({ blob }) => {
        console.log('Upload berhasil:', blob.url);
      }
    });

    return response.status(200).json(jsonResponse);

  } catch (error) {
    console.error('BLOB ERROR:', error);

    return response.status(400).json({
      error: error.message
    });
  }
}

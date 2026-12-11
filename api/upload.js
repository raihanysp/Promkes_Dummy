
import { handleUpload } from '@vercel/blob/client';

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    return response.status(405).json({
      error: 'Method not allowed'
    });
  }

  try {
    const jsonResponse = await handleUpload({
      body: request.body,
      request,

      onBeforeGenerateToken: async (pathname) => {
        return {
          allowedContentTypes: [
            'application/pdf',
            'image/jpeg',
            'image/png',
            'image/webp'
          ],
          addRandomSuffix: true,
          maximumSizeInBytes: 50 * 1024 * 1024
        };
      },

      onUploadCompleted: async ({ blob }) => {
        console.log('Upload berhasil:', blob.url);
      }
    });

    return response.status(200).json(jsonResponse);

  } catch (error) {
    console.error('VERCEL BLOB ERROR:', error);

    return response.status(400).json({
      error: error.message || 'Gagal memproses upload'
    });
  }
}

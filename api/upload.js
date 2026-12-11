import { handleUpload } from '@vercel/blob/client';

export default async function handler(request, response) {
  const body = request.body;

  try {
    const jsonResponse = await handleUpload({
      body,
      request,

      onBeforeGenerateToken: async (pathname) => ({
        allowedContentTypes: [
          'application/pdf',
          'image/jpeg',
          'image/png',
          'image/webp'
        ],
        addRandomSuffix: true
      }),

      onUploadCompleted: async ({ blob }) => {
        console.log('Upload selesai:', blob.url);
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

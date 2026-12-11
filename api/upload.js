
import { handleUpload } from '@vercel/blob/client';

export default async function handler(request, response) {
  console.log('Upload API dipanggil:', request.method);

  if (request.method !== 'POST') {
    return response.status(405).json({
      error: 'Method not allowed'
    });
  }

  try {
    console.log(
      'Blob token tersedia:',
      Boolean(process.env.BLOB_READ_WRITE_TOKEN)
    );

    const result = await handleUpload({
      body: request.body,
      request,

      onBeforeGenerateToken: async (pathname) => {
        console.log('Generate token untuk:', pathname);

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
        console.log('Upload selesai:', blob.url);
      }
    });

    return response.status(200).json(result);

  } catch (error) {
    console.error('UPLOAD ERROR:', error);

    return response.status(500).json({
      error: error.message
    });
  }
}

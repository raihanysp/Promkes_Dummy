export default async function handler(request, response) {
  return response.status(200).json({ 
    status: "Sukses", 
    message: "API berjalan dengan baik!",
    tokenTersedia: !!process.env.BLOB_READ_WRITE_TOKEN 
  });
}

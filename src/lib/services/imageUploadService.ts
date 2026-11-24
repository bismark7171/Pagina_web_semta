export async function uploadReceiptImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", "semta_upload");
  formData.append("folder", "semta/reservas/comprobantes");

  const response = await fetch("https://api.cloudinary.com/v1_1/qtgzf0y4/image/upload", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Error al subir imagen");
  }

  const data = await response.json();
  return data.secure_url;
}

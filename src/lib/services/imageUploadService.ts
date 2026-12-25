/** Cloudinary de SEMTA (subida pública sin firma, solo a la carpeta de comprobantes). */
const URL_SUBIDA = "https://api.cloudinary.com/v1_1/qtgzf0y4/image/upload";
const PRESET = "semta_upload";
const CARPETA = "semta/reservas/comprobantes";

export const SUBIDA_SIN_INTERNET =
  "No pudimos subir la foto. Revise su internet e intente de nuevo.";
export const SUBIDA_RECHAZADA =
  "No pudimos subir la foto. Pruebe con una foto más pequeña o intente de nuevo.";

/** Sube la foto del comprobante (chat y página de pago) y devuelve su URL. */
export async function uploadReceiptImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", PRESET);
  formData.append("folder", CARPETA);

  let response: Response;
  try {
    response = await fetch(URL_SUBIDA, { method: "POST", body: formData });
  } catch {
    throw new Error(SUBIDA_SIN_INTERNET);
  }

  if (!response.ok) {
    throw new Error(SUBIDA_RECHAZADA);
  }

  const data = await response.json();
  return data.secure_url;
}

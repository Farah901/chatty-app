export const compressImage = async (file, maxBytes = 70 * 1024) => {
  const bitmap = await createImageBitmap(file);

  try {
    const canvas = document.createElement("canvas");
    let scale = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height));

    for (let attempt = 0; attempt < 16; attempt++) {
      if (attempt > 0 && attempt % 4 === 0) {
        scale *= 0.8;
      }

      const width = Math.max(1, Math.round(bitmap.width * scale));
      const height = Math.max(1, Math.round(bitmap.height * scale));

      canvas.width = width;
      canvas.height = height;

      const context = canvas.getContext("2d");
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, width, height);
      context.drawImage(bitmap, 0, 0, width, height);

      const quality = 0.82 - (attempt % 4) * 0.1;
      const result = canvas.toDataURL("image/jpeg", quality);

      const base64 = result.split(",")[1];
      const size = Math.ceil((base64.length * 3) / 4);

      if (size <= maxBytes) {
        return result;
      }
    }

    throw new Error("Image is too large to compress. Please choose a smaller image.");
  } finally {
    bitmap.close();
  }
};

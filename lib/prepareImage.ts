/** The API takes pictures up to 5 MB; phone photos are often larger than that and than any page needs. */
const MAX_BYTES = 5 * 1024 * 1024;
const LARGE_BYTES = 1.5 * 1024 * 1024;
const MAX_SIDE = 2000;
const ACCEPTED = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

/** Makes a chosen picture ready to upload, shrinking it when it is large. Throws a message for the user. */
export async function prepareImage(file: File): Promise<File> {
  const accepted = ACCEPTED.includes(file.type);
  // Redrawing would stop an animated GIF
  const keep = accepted && (file.type === 'image/gif' || file.size <= LARGE_BYTES);

  if (!keep) {
    try {
      return await redraw(file);
    } catch {
      if (!accepted) throw new Error(`${file.name} is not a picture this browser can read. Use JPG, PNG, WebP or GIF.`);
    }
  }
  if (file.size > MAX_BYTES) throw new Error(`${file.name} is larger than 5 MB. Choose a smaller picture.`);
  return file;
}

async function redraw(file: File): Promise<File> {
  const picture = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, MAX_SIDE / Math.max(picture.width, picture.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('No canvas');
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();

  // PNG can be see-through, which JPEG would turn black
  const type = file.type === 'image/png' ? 'image/webp' : 'image/jpeg';
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.85));
  if (!blob) throw new Error('Not drawn');
  const result = blob.size < file.size || !ACCEPTED.includes(file.type) ? blob : file;
  if (result === file) return file;
  const extension = { 'image/webp': 'webp', 'image/jpeg': 'jpg' }[blob.type] ?? 'png';
  return new File([blob], `${file.name.replace(/\.[^.]+$/, '') || 'photo'}.${extension}`, { type: blob.type });
}

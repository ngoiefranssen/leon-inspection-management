import { formatFooterDate } from '@/utils/documentFooter';

const MIN_WIDTH = 720;

function targetSize(width: number, height: number) {
  const safeWidth = Math.max(width, 1);
  const safeHeight = Math.max(height, 1);
  if (safeWidth >= MIN_WIDTH) return { width: safeWidth, height: safeHeight };
  const scale = MIN_WIDTH / safeWidth;
  return { width: MIN_WIDTH, height: Math.max(1, Math.round(safeHeight * scale)) };
}

export function drawPhotoFooter(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  uploadedAt: string,
) {
  const barHeight = Math.max(44, Math.round(height * 0.1));
  ctx.fillStyle = 'rgba(28, 12, 8, 0.92)';
  ctx.fillRect(0, height - barHeight, width, barHeight);
  const fontSize = Math.max(18, Math.round(width * 0.034));
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.font = `600 ${fontSize}px Arial, sans-serif`;
  const x = width - Math.round(fontSize * 0.7);
  ctx.fillText(formatFooterDate(uploadedAt), x, height - barHeight / 2);
}

function loadImage(uri: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Impossible de lire la photo'));
    image.src = uri;
  });
}

/** Draws the date and the day onto the picture and returns a JPEG data URL. */
export async function stampImageUri(uri: string, uploadedAt: string) {
  if (typeof document === 'undefined') return uri;
  const image = await loadImage(uri);
  const size = targetSize(image.naturalWidth || image.width, image.naturalHeight || image.height);
  const canvas = document.createElement('canvas');
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return uri;
  ctx.drawImage(image, 0, 0, size.width, size.height);
  drawPhotoFooter(ctx, size.width, size.height, uploadedAt);
  return canvas.toDataURL('image/jpeg', 0.85);
}

export function captureVideoFrame(video: HTMLVideoElement, uploadedAt: string) {
  const size = targetSize(video.videoWidth, video.videoHeight);
  const canvas = document.createElement('canvas');
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas indisponible');
  ctx.drawImage(video, 0, 0, size.width, size.height);
  drawPhotoFooter(ctx, size.width, size.height, uploadedAt);
  return canvas.toDataURL('image/jpeg', 0.85);
}

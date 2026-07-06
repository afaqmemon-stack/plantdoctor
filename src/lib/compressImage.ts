import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

/** Longest edge sent to the analysis API — Plant.id gains nothing above this. */
const MAX_EDGE_PX = 1024;
const JPEG_QUALITY = 0.7;

export interface CompressedImage {
  uri: string;
  base64: string;
}

/**
 * Resize to ≤1024px on the longest edge and re-encode as JPEG before upload.
 * Cuts a 12MP photo (~4–6 MB) to roughly 100–200 KB.
 */
export async function compressImage(
  uri: string,
  width: number,
  height: number,
): Promise<CompressedImage> {
  const context = ImageManipulator.manipulate(uri);

  const longest = Math.max(width, height);
  if (longest > MAX_EDGE_PX) {
    const scale = MAX_EDGE_PX / longest;
    context.resize({
      width: Math.round(width * scale),
      height: Math.round(height * scale),
    });
  }

  const rendered = await context.renderAsync();
  const saved = await rendered.saveAsync({
    format: SaveFormat.JPEG,
    compress: JPEG_QUALITY,
    base64: true,
  });

  if (!saved.base64) {
    throw new Error('Image compression produced no base64 output');
  }
  return { uri: saved.uri, base64: saved.base64 };
}

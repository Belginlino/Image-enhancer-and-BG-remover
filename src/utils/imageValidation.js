/**
 * Validates uploaded image files against supported formats and safety rules.
 */

export const SUPPORTED_FORMATS = ['png', 'jpg', 'jpeg', 'webp', 'svg'];
export const SUPPORTED_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml'
];

export const MAX_FILE_SIZE_MB = 50; // Configurable max size
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export function validateImageFile(file) {
  if (!file) {
    return { valid: false, error: 'No file provided' };
  }

  const extension = file.name.split('.').pop().toLowerCase();
  const mimeType = file.type.toLowerCase();

  const isExtSupported = SUPPORTED_FORMATS.includes(extension);
  const isMimeSupported = SUPPORTED_MIME_TYPES.includes(mimeType) || mimeType === '';

  if (!isExtSupported && !isMimeSupported) {
    return {
      valid: false,
      error: `Unsupported file format ".${extension}". Supported formats: PNG, JPG, JPEG, WEBP, SVG.`
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File size exceeds the ${MAX_FILE_SIZE_MB}MB limit for browser processing. Try a smaller file or compress it first.`
    };
  }

  return { valid: true, extension, mimeType };
}

/**
 * Sanitizes SVG code to prevent XSS / malicious scripts
 */
export function sanitizeSVG(svgString) {
  if (typeof svgString !== 'string') return '';
  // Strip out script tags and inline javascript handlers
  let clean = svgString.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '');
  clean = clean.replace(/on\w+="[^"]*"/gi, '');
  clean = clean.replace(/on\w+='[^']*'/gi, '');
  clean = clean.replace(/javascript:/gi, '');
  return clean;
}

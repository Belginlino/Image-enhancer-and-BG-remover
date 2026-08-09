import confetti from 'canvas-confetti';

/**
 * Triggers a file download in browser from Blob or URL
 */
export function downloadFile(blobOrUrl, fileName) {
  const isString = typeof blobOrUrl === 'string';
  const url = isString ? blobOrUrl : URL.createObjectURL(blobOrUrl);

  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  if (!isString) {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // Trigger celebration micro-animation
  try {
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#6366f1', '#3b82f6', '#10b981', '#f59e0b']
    });
  } catch (e) {
    // Ignore confetti errors if canvas is unsupported
  }
}

/**
 * Sanitizes base filename for export
 */
export function generateExportFileName(originalName, toolPrefix = 'pixelforge', suffix = 'processed', extension = 'png') {
  const baseName = (originalName || 'image').replace(/\.[^/.]+$/, '');
  const cleanBase = baseName.replace(/[^a-zA-Z0-9_-]/g, '_');
  return `${cleanBase}_${toolPrefix}_${suffix}.${extension}`;
}

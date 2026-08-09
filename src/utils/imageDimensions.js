/**
 * Calculates output dimensions preserving aspect ratio.
 * Ensures images are never stretched or distorted.
 */
export function calculateOutputDimensions(originalWidth, originalHeight, targetPreset = 'original', customWidth = null, customHeight = null, lockAspect = true) {
  if (!originalWidth || !originalHeight) {
    return { width: 1920, height: 1080, scale: 1, label: 'Standard' };
  }

  const aspectRatio = originalWidth / originalHeight;

  if (targetPreset === 'custom') {
    let w = parseInt(customWidth, 10) || originalWidth;
    let h = parseInt(customHeight, 10) || originalHeight;
    if (lockAspect) {
      if (customWidth && !customHeight) {
        h = Math.round(w / aspectRatio);
      } else if (customHeight && !customWidth) {
        w = Math.round(h * aspectRatio);
      }
    }
    const scale = w / originalWidth;
    return { width: w, height: h, scale, label: 'Custom' };
  }

  if (targetPreset === '2k') {
    // Target 2560px for longest dimension
    const targetMax = 2560;
    let width, height;
    if (originalWidth >= originalHeight) {
      width = Math.max(originalWidth, targetMax);
      height = Math.round(width / aspectRatio);
    } else {
      height = Math.max(originalHeight, targetMax);
      width = Math.round(height * aspectRatio);
    }
    const scale = width / originalWidth;
    return { width, height, scale, label: '2K' };
  }

  if (targetPreset === '4k') {
    // Target 3840px for longest dimension
    const targetMax = 3840;
    let width, height;
    if (originalWidth >= originalHeight) {
      width = Math.max(originalWidth, targetMax);
      height = Math.round(width / aspectRatio);
    } else {
      height = Math.max(originalHeight, targetMax);
      width = Math.round(height * aspectRatio);
    }
    const scale = width / originalWidth;
    return { width, height, scale, label: '4K' };
  }

  if (targetPreset === '2x') {
    const width = originalWidth * 2;
    const height = originalHeight * 2;
    return { width, height, scale: 2, label: '2×' };
  }

  if (targetPreset === '4x') {
    const width = originalWidth * 4;
    const height = originalHeight * 4;
    return { width, height, scale: 4, label: '4×' };
  }

  // Default: original
  return {
    width: originalWidth,
    height: originalHeight,
    scale: 1,
    label: 'Original'
  };
}

/**
 * Checks if an image is Native 4K or lower.
 */
export function getResolutionCategory(width, height) {
  const maxDim = Math.max(width, height);
  if (maxDim >= 3840) return { category: '4K Native', is4K: true, badge: '4K Native' };
  if (maxDim >= 2560) return { category: '2K QHD', is4K: false, badge: '2K QHD' };
  if (maxDim >= 1920) return { category: 'Full HD', is4K: false, badge: '1080p' };
  if (maxDim >= 1280) return { category: 'HD', is4K: false, badge: '720p' };
  return { category: 'Low Res / SD', is4K: false, badge: 'SD' };
}

/**
 * Format bytes to readable string (e.g., 2.4 MB)
 */
export function formatBytes(bytes, decimals = 1) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

/**
 * Gets simplified aspect ratio string e.g. "16:9", "4:3", "1:1"
 */
export function getAspectRatioLabel(width, height) {
  if (!width || !height) return '1:1';
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const divisor = gcd(width, height);
  const wRatio = width / divisor;
  const hRatio = height / divisor;

  // Approximate standard ratios for clean display
  const decimal = width / height;
  if (Math.abs(decimal - 1.777) < 0.05) return '16:9';
  if (Math.abs(decimal - 1.333) < 0.05) return '4:3';
  if (Math.abs(decimal - 1.0) < 0.05) return '1:1';
  if (Math.abs(decimal - 0.5625) < 0.05) return '9:16';
  if (Math.abs(decimal - 0.75) < 0.05) return '3:4';
  if (Math.abs(decimal - 1.5) < 0.05) return '3:2';

  if (wRatio < 50 && hRatio < 50) {
    return `${wRatio}:${hRatio}`;
  }
  return `${decimal.toFixed(2)}:1`;
}

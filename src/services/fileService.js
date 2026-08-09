import { validateImageFile, sanitizeSVG } from '../utils/imageValidation';
import { getAspectRatioLabel } from '../utils/imageDimensions';

/**
 * Parses uploaded File object and returns standardized metadata + HTMLImageElement / SVG string.
 */
export async function processInputFile(file) {
  const validation = validateImageFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const isSVG = file.type === 'image/svg+xml' || file.name.endsWith('.svg');

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => reject(new Error('Failed to read image file.'));

    if (isSVG) {
      reader.onload = (e) => {
        try {
          const rawSVG = e.target.result;
          const cleanSVG = sanitizeSVG(rawSVG);

          // Parse SVG dimensions or default
          const parser = new DOMParser();
          const svgDoc = parser.parseFromString(cleanSVG, 'image/svg+xml');
          const svgEl = svgDoc.documentElement;

          let width = parseInt(svgEl.getAttribute('width'), 10) || 800;
          let height = parseInt(svgEl.getAttribute('height'), 10) || 600;

          if (svgEl.hasAttribute('viewBox')) {
            const viewBox = svgEl.getAttribute('viewBox').split(/[\s,]+/);
            if (viewBox.length === 4) {
              width = parseFloat(viewBox[2]) || width;
              height = parseFloat(viewBox[3]) || height;
            }
          }

          const blob = new Blob([cleanSVG], { type: 'image/svg+xml' });
          const previewUrl = URL.createObjectURL(blob);

          const img = new Image();
          img.onload = () => {
            resolve({
              file,
              name: file.name,
              size: file.size,
              type: 'SVG',
              mimeType: file.type,
              width: Math.round(width),
              height: Math.round(height),
              aspectRatio: getAspectRatioLabel(width, height),
              previewUrl,
              isSVG: true,
              rawSVG: cleanSVG,
              imageElement: img
            });
          };
          img.onerror = () => reject(new Error('Failed to render SVG preview image.'));
          img.src = previewUrl;
        } catch (err) {
          reject(new Error('Invalid or corrupted SVG file format.'));
        }
      };
      reader.readAsText(file);
    } else {
      reader.onload = (e) => {
        const previewUrl = e.target.result;
        const img = new Image();
        img.onload = () => {
          resolve({
            file,
            name: file.name,
            size: file.size,
            type: file.name.split('.').pop().toUpperCase(),
            mimeType: file.type,
            width: img.naturalWidth,
            height: img.naturalHeight,
            aspectRatio: getAspectRatioLabel(img.naturalWidth, img.naturalHeight),
            previewUrl,
            isSVG: false,
            imageElement: img
          });
        };
        img.onerror = () => reject(new Error('Failed to load image. File may be corrupted.'));
        img.src = previewUrl;
      };
      reader.readAsDataURL(file);
    }
  });
}

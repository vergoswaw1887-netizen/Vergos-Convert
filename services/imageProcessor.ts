import { ProcessingOptions } from '../types';

/**
 * Calculates new dimensions based on resize options
 */
const calculateDimensions = (
  width: number,
  height: number,
  options: ProcessingOptions
): { width: number; height: number } => {
  let newWidth = width;
  let newHeight = height;

  if (options.resizeMode === 'percentage') {
    const ratio = options.resizeValue / 100;
    newWidth = Math.round(width * ratio);
    newHeight = Math.round(height * ratio);
  } else if (options.resizeMode === 'width') {
    newWidth = options.resizeValue;
    if (options.maintainAspectRatio) {
      newHeight = Math.round(height * (newWidth / width));
    }
  } else if (options.resizeMode === 'height') {
    newHeight = options.resizeValue;
    if (options.maintainAspectRatio) {
      newWidth = Math.round(width * (newHeight / height));
    }
  }

  return { width: newWidth, height: newHeight };
};

/**
 * Draws the watermark onto the canvas
 */
const drawWatermark = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  options: ProcessingOptions['watermark']
) => {
  if (!options.enabled || !options.text) return;

  let fontSize = options.fontSize;
  
  if (options.fontSizeUnit === 'percent') {
    fontSize = Math.max(12, (width * options.fontSize) / 100);
  }

  const fontFamily = options.fontFamily || 'sans-serif';
  ctx.font = `bold ${fontSize}px ${fontFamily}`;
  ctx.fillStyle = options.color;
  ctx.globalAlpha = options.opacity;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';

  const textMetrics = ctx.measureText(options.text);
  const textWidth = textMetrics.width;
  const textHeight = fontSize;

  let x = width / 2;
  let y = height / 2;
  const padding = width * 0.05;

  switch (options.position) {
    case 'top-left': x = padding + textWidth / 2; y = padding + textHeight / 2; break;
    case 'top-center': x = width / 2; y = padding + textHeight / 2; break;
    case 'top-right': x = width - padding - textWidth / 2; y = padding + textHeight / 2; break;
    case 'center-left': x = padding + textWidth / 2; y = height / 2; break;
    case 'center': x = width / 2; y = height / 2; break;
    case 'center-right': x = width - padding - textWidth / 2; y = height / 2; break;
    case 'bottom-left': x = padding + textWidth / 2; y = height - padding - textHeight / 2; break;
    case 'bottom-center': x = width / 2; y = height - padding - textHeight / 2; break;
    case 'bottom-right': x = width - padding - textWidth / 2; y = height - padding - textHeight / 2; break;
  }

  ctx.fillText(options.text, x, y);
  ctx.globalAlpha = 1.0;
};

const getBlobFromCanvas = (canvas: HTMLCanvasElement, format: string, quality: number): Promise<Blob | null> => {
    return new Promise((resolve) => canvas.toBlob(resolve, format, quality));
};

export const processImageFile = async (
  file: File,
  options: ProcessingOptions
): Promise<{ blob: Blob; width: number; height: number }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const img = new Image();
      img.onload = async () => {
        try {
            // 1. Determine Source Dimensions (Crop vs Original)
            let srcX = 0;
            let srcY = 0;
            let srcW = img.width;
            let srcH = img.height;

            if (options.crop && options.crop.enabled) {
                // If crop options are provided as ratios (0-1), convert to pixels
                // For this implementation, we assume options.crop provides pixels or we calculate simplified center crops
                
                // Simple Logic for Preset Crops (Center Crop)
                if (options.crop.aspectRatio !== 'free') {
                     let targetRatio = 1;
                     if (options.crop.aspectRatio === '16:9') targetRatio = 16/9;
                     if (options.crop.aspectRatio === '4:3') targetRatio = 4/3;
                     
                     const currentRatio = img.width / img.height;
                     
                     if (currentRatio > targetRatio) {
                         // Image is wider than target -> Crop width
                         srcW = img.height * targetRatio;
                         srcX = (img.width - srcW) / 2;
                     } else {
                         // Image is taller than target -> Crop height
                         srcH = img.width / targetRatio;
                         srcY = (img.height - srcH) / 2;
                     }
                }
            }

            // 2. Calculate Final Dimensions (Resize)
            const { width: destW, height: destH } = calculateDimensions(srcW, srcH, options);
            
            const canvas = document.createElement('canvas');
            canvas.width = destW;
            canvas.height = destH;
            const ctx = canvas.getContext('2d');

            if (!ctx) {
              reject(new Error('Canvas context not available'));
              return;
            }

            // 3. Draw (Crop + Resize happens here)
            // drawImage(image, sx, sy, sWidth, sHeight, dx, dy, dWidth, dHeight)
            ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, destW, destH);

            // Apply watermark if enabled
            drawWatermark(ctx, destW, destH, options.watermark);

            // Compression Logic
            let quality = options.quality;
            let blob = await getBlobFromCanvas(canvas, options.format, quality);

            // Target Size Logic
            if (options.useTargetSize && options.targetSizeValue > 0 && blob) {
                const targetBytes = options.targetSizeUnit === 'KB' 
                    ? options.targetSizeValue * 1024 
                    : options.targetSizeValue * 1024 * 1024;
                
                let minQuality = 0.05;
                let maxQuality = 1.0;
                let attempts = 0;
                
                // Iterative approach to find best quality within size
                // We start from current quality and decrease if needed
                while (blob && blob.size > targetBytes && quality > minQuality && attempts < 10) {
                     // Decrease quality more aggressively if far off
                     const sizeRatio = blob.size / targetBytes;
                     const step = sizeRatio > 2 ? 0.2 : 0.05;
                     
                     quality = Math.max(minQuality, quality - step);
                     blob = await getBlobFromCanvas(canvas, options.format, quality);
                     attempts++;
                }
            }

            if (blob) {
              resolve({ blob, width: destW, height: destH });
            } else {
              reject(new Error('Compression failed'));
            }
        } catch (err) {
            reject(err);
        }
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};
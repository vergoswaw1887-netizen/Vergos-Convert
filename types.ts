export type ToolMode = 'image' | 'video' | 'pdf';
export type ActionMode = 'compress' | 'crop' | 'resize' | 'merge';

export interface ProcessingOptions {
  quality: number; // 0.1 to 1.0
  format: 'image/jpeg' | 'image/png' | 'image/webp';
  resizeMode: 'none' | 'percentage' | 'width' | 'height';
  resizeValue: number;
  maintainAspectRatio: boolean;
  stripExif: boolean;
  useTargetSize: boolean;
  targetSizeValue: number;
  targetSizeUnit: 'KB' | 'MB';
  crop: {
      enabled: boolean;
      x: number;
      y: number;
      width: number;
      height: number;
      aspectRatio: 'free' | '1:1' | '16:9' | '4:3';
  };
  watermark: {
    enabled: boolean;
    text: string;
    opacity: number;
    color: string;
    position: 'top-left' | 'top-center' | 'top-right' | 'center-left' | 'center' | 'center-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
    fontSize: number;
    fontFamily: string;
    fontSizeUnit: 'percent' | 'px';
  };
}

export interface ProcessedImage {
  id: string;
  originalFile: File;
  originalPreview: string;
  processedBlob: Blob | null;
  processedPreview: string | null;
  status: 'pending' | 'processing' | 'done' | 'error';
  originalSize: number;
  processedSize: number;
  stats: {
    compressionRatio: number;
    timeTaken: number;
  };
}
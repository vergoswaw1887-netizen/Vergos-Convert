import React, { useState, useRef } from 'react';
import { X, ArrowLeftRight, Download } from 'lucide-react';
import { ProcessedImage } from '../types';

interface ComparisonModalProps {
  image: ProcessedImage;
  onClose: () => void;
}

const ComparisonModal: React.FC<ComparisonModalProps> = ({ image, onClose }) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleDrag = (e: React.MouseEvent | React.TouchEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const position = ((x - rect.left) / rect.width) * 100;
    setSliderPosition(Math.min(100, Math.max(0, position)));
  };

  const handleDownload = () => {
      if(image.processedBlob) {
        const url = URL.createObjectURL(image.processedBlob);
        const a = document.createElement('a');
        a.href = url;
        const ext = image.processedBlob.type.split('/')[1];
        const name = image.originalFile.name.substring(0, image.originalFile.name.lastIndexOf('.'));
        a.download = `${name}_vergosconvert.${ext}`;
        a.click();
        URL.revokeObjectURL(url);
      }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-5xl bg-white rounded-xl overflow-hidden flex flex-col max-h-[90vh] shadow-2xl">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
          <div className="flex items-center gap-3">
            <ArrowLeftRight className="text-indigo-600 w-5 h-5" />
            <h3 className="font-bold text-lg text-slate-800">Visual Inspection</h3>
            <span className="text-xs px-2 py-1 rounded-full bg-emerald-100 text-emerald-700 font-medium">
              Saved {Math.round(image.stats.compressionRatio)}%
            </span>
          </div>
          <div className="flex gap-2">
             <button
              onClick={handleDownload}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors text-white flex items-center gap-2 text-sm font-medium"
            >
              <Download className="w-4 h-4" /> Save
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-200 rounded-lg transition-colors text-gray-500 hover:text-red-500"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Comparison Area */}
        <div className="relative flex-1 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-gray-100 flex items-center justify-center overflow-hidden select-none">
          <div 
            ref={containerRef}
            className="relative w-full h-full max-h-[70vh] flex justify-center cursor-ew-resize group"
            onMouseMove={(e) => e.buttons === 1 && handleDrag(e)}
            onTouchMove={handleDrag}
            onClick={handleDrag}
          >
             {/* Processed (After) - Base Layer */}
             <div className="absolute inset-0 flex items-center justify-center p-8">
                {image.processedPreview && (
                    <img 
                        src={image.processedPreview} 
                        className="max-w-full max-h-full object-contain shadow-2xl"
                        alt="After" 
                    />
                )}
                <div className="absolute top-8 right-8 bg-indigo-600/90 text-white px-3 py-1 rounded text-sm font-bold shadow-lg pointer-events-none">
                    AFTER ({ (image.processedSize / 1024).toFixed(1) } KB)
                </div>
             </div>

             {/* Original (Before) - Clipped Layer */}
             <div 
                className="absolute inset-0 flex items-center justify-center p-8 bg-gray-100 overflow-hidden border-r-2 border-indigo-600 shadow-[0_0_20px_rgba(79,70,229,0.3)]"
                style={{ width: `${sliderPosition}%` }}
             >
                 <div className="w-full h-full flex items-center justify-center relative" style={{ width: containerRef.current?.offsetWidth }}>
                    <img 
                        src={image.originalPreview} 
                        className="max-w-full max-h-full object-contain"
                        alt="Before"
                    />
                     <div className="absolute top-0 right-0 m-8 bg-gray-600/90 text-white px-3 py-1 rounded text-sm font-bold shadow-lg pointer-events-none">
                        BEFORE ({ (image.originalSize / 1024).toFixed(1) } KB)
                    </div>
                 </div>
             </div>

             {/* Slider Handle */}
             <div 
                className="absolute top-0 bottom-0 w-1 bg-transparent cursor-ew-resize flex items-center justify-center pointer-events-none"
                style={{ left: `${sliderPosition}%` }}
             >
                <div className="w-10 h-10 rounded-full bg-white border-4 border-indigo-600 shadow-lg flex items-center justify-center -ml-1 text-indigo-600 font-bold z-10">
                    <ArrowLeftRight className="w-5 h-5" />
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComparisonModal;
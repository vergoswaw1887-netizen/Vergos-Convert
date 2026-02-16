import React, { useRef, useState } from 'react';
import { Plus, ChevronDown } from 'lucide-react';

interface DropZoneProps {
  onFilesAdded: (files: File[]) => void;
  accept: string;
  label?: string;
}

const DropZone: React.FC<DropZoneProps> = ({ onFilesAdded, accept, label = "Pilih File" }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesAdded(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesAdded(Array.from(e.target.files));
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        w-full bg-[#f8faff] border-2 border-dashed rounded-lg p-6 md:p-10 transition-all duration-200
        flex flex-col items-center justify-center text-center
        ${isDragOver ? 'border-brand-primary bg-indigo-50' : 'border-indigo-200'}
      `}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        className="hidden"
        multiple
        accept={accept}
      />
      
      <div className="w-full max-w-sm">
        <div className="flex shadow-lg shadow-indigo-500/20 rounded-md overflow-hidden">
            <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 bg-brand-primary hover:bg-indigo-600 text-white font-semibold py-4 px-6 flex items-center justify-center gap-2 text-lg transition-colors"
            >
                <Plus className="w-5 h-5" /> {label}
            </button>
            <button 
                className="bg-[#4752c4] hover:bg-indigo-700 text-white px-4 flex items-center justify-center border-l border-white/20 transition-colors"
                onClick={() => fileInputRef.current?.click()}
            >
                <ChevronDown className="w-5 h-5" />
            </button>
        </div>
      </div>

      <div className="mt-6 space-y-2">
        <p className="text-sm text-slate-600">
            Ukuran file maksimum 1GB. <span className="text-brand-primary cursor-pointer hover:underline">Mendaftar</span> untuk lebih lanjut
        </p>
        <p className="text-xs text-slate-400">
            Dengan melanjutkan, Anda menyetujui <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer" className="underline cursor-pointer hover:text-brand-primary">Ketentuan Penggunaan</a> kami.
        </p>
      </div>
    </div>
  );
};

export default DropZone;
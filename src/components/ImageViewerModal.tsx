import { X } from 'lucide-react';
import type { NoteImage } from '../types';

interface ImageViewerModalProps {
  image: NoteImage;
  onClose: () => void;
}

export function ImageViewerModal({ image, onClose }: ImageViewerModalProps) {
  return (
    <div
      className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close preview"
        className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
      >
        <X className="w-6 h-6" />
      </button>
      <img
        src={image.dataUrl}
        alt={image.kind === 'drawing' ? 'Drawing note' : 'Attached image'}
        className="max-w-full max-h-[88vh] rounded-2xl shadow-2xl bg-white object-contain"
      />
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Check, Eraser, Pencil, Trash2, Undo2, X } from 'lucide-react';
import type { Language, NoteImage } from '../types';
import { createId } from '../utils/dateUtils';

interface DrawingPadModalProps {
  language: Language;
  onSave: (image: NoteImage) => void;
  onClose: () => void;
}

const PEN_COLORS = [
  { id: 'black', value: '#1C1917', label: 'Black' },
  { id: 'blue', value: '#2563EB', label: 'Blue' },
  { id: 'red', value: '#DC2626', label: 'Red' },
  { id: 'green', value: '#059669', label: 'Green' },
  { id: 'amber', value: '#D97706', label: 'Amber' },
  { id: 'purple', value: '#7C3AED', label: 'Purple' },
];

const BRUSH_SIZES = [3, 6, 12];

const COPY: Record<
  Language,
  {
    title: string;
    hint: string;
    pen: string;
    eraser: string;
    undo: string;
    clear: string;
    save: string;
    cancel: string;
    emptyWarning: string;
  }
> = {
  mr: {
    title: 'ड्रॉइंग नोट',
    hint: 'बोटाने किंवा माउसने येथे काढा',
    pen: 'पेन',
    eraser: 'रबर',
    undo: 'मागे',
    clear: 'साफ करा',
    save: 'जतन करा',
    cancel: 'रद्द',
    emptyWarning: 'आधी काहीतरी काढा!',
  },
  hi: {
    title: 'ड्रॉइंग नोट',
    hint: 'उंगली या माउस से यहाँ बनाएँ',
    pen: 'पेन',
    eraser: 'रबर',
    undo: 'पीछे',
    clear: 'साफ़ करें',
    save: 'सहेजें',
    cancel: 'रद्द',
    emptyWarning: 'पहले कुछ बनाएँ!',
  },
  en: {
    title: 'Drawing Note',
    hint: 'Draw here with finger, stylus, or mouse',
    pen: 'Pen',
    eraser: 'Eraser',
    undo: 'Undo',
    clear: 'Clear',
    save: 'Save Drawing',
    cancel: 'Cancel',
    emptyWarning: 'Please draw something first!',
  },
};

export function DrawingPadModal({ language, onSave, onClose }: DrawingPadModalProps) {
  const c = COPY[language];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [penColor, setPenColor] = useState('#1C1917');
  const [brushSize, setBrushSize] = useState(6);
  const [isEraser, setIsEraser] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, []);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const pushSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setHistory((prev) => [...prev.slice(-19), canvas.toDataURL('image/png')]);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    pushSnapshot();
    canvas.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);
    isDrawingRef.current = true;
    lastPointRef.current = pt;

    ctx.strokeStyle = isEraser ? '#FFFFFF' : penColor;
    ctx.lineWidth = isEraser ? brushSize * 2.6 : brushSize;
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.lineTo(pt.x + 0.1, pt.y + 0.1);
    ctx.stroke();
    setHasDrawn(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || !lastPointRef.current) return;

    const pt = getCanvasPoint(e);
    ctx.strokeStyle = isEraser ? '#FFFFFF' : penColor;
    ctx.lineWidth = isEraser ? brushSize * 2.6 : brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPointRef.current = pt;
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || history.length === 0) return;
    const previousUrl = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
    };
    img.src = previousUrl;
    if (history.length === 1) {
      setHasDrawn(false);
    }
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    pushSnapshot();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!hasDrawn) {
      window.alert(c.emptyWarning);
      return;
    }
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    onSave({
      id: createId('draw'),
      dataUrl,
      kind: 'drawing',
      createdAt: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-stone-950/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={c.title}
    >
      <div className="w-full max-w-2xl bg-[#FAF9F6] dark:bg-[#1E1D1B] rounded-3xl border border-stone-200 dark:border-stone-700 shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-fade-up">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3 bg-white dark:bg-[#252422] border-b border-stone-200 dark:border-stone-700 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100 text-devanagari">
              {c.title}
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">{c.hint}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={c.cancel}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-stone-500 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tools */}
        <div className="px-4 py-2.5 bg-stone-100/90 dark:bg-[#2A2926] border-b border-stone-200 dark:border-stone-700 flex flex-wrap items-center justify-between gap-2">
          {/* Colors */}
          <div className="flex items-center gap-1.5">
            {PEN_COLORS.map((col) => (
              <button
                key={col.id}
                type="button"
                aria-label={col.label}
                onClick={() => {
                  setIsEraser(false);
                  setPenColor(col.value);
                }}
                style={{ backgroundColor: col.value }}
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 cursor-pointer transition-transform ${
                  !isEraser && penColor === col.value
                    ? 'scale-110 border-white ring-2 ring-amber-400'
                    : 'border-white/70 hover:scale-105'
                }`}
              />
            ))}
          </div>

          {/* Brush sizes + Pen/Eraser + Undo/Clear */}
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-1 bg-white dark:bg-stone-800 rounded-xl p-1 border border-stone-200 dark:border-stone-700">
              {BRUSH_SIZES.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setBrushSize(sz)}
                  aria-label={`Size ${sz}`}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer ${
                    brushSize === sz
                      ? 'bg-amber-400/90 text-stone-900'
                      : 'text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-700'
                  }`}
                >
                  <span
                    className="rounded-full bg-current"
                    style={{ width: Math.min(sz + 3, 14), height: Math.min(sz + 3, 14) }}
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setIsEraser(false)}
              title={c.pen}
              aria-label={c.pen}
              className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer ${
                !isEraser
                  ? 'bg-stone-900 text-white dark:bg-amber-400 dark:text-stone-900'
                  : 'bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-700'
              }`}
            >
              <Pencil className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsEraser(true)}
              title={c.eraser}
              aria-label={c.eraser}
              className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer ${
                isEraser
                  ? 'bg-stone-900 text-white dark:bg-amber-400 dark:text-stone-900'
                  : 'bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-700'
              }`}
            >
              <Eraser className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0}
              title={c.undo}
              aria-label={c.undo}
              className="w-9 h-9 rounded-xl flex items-center justify-center bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-700 disabled:opacity-40 cursor-pointer"
            >
              <Undo2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleClear}
              title={c.clear}
              aria-label={c.clear}
              className="w-9 h-9 rounded-xl flex items-center justify-center bg-white dark:bg-stone-800 text-red-600 dark:text-red-400 border border-stone-200 dark:border-stone-700 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Canvas */}
        <div className="p-3 sm:p-4 bg-stone-200/70 dark:bg-[#141312] flex-1 flex items-center justify-center min-h-[260px]">
          <canvas
            ref={canvasRef}
            width={900}
            height={560}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="w-full max-h-[55vh] bg-white rounded-2xl shadow-md border border-stone-300/80 touch-none cursor-crosshair"
            style={{ aspectRatio: '900 / 560' }}
          />
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-5 py-3 bg-white dark:bg-[#252422] border-t border-stone-200 dark:border-stone-700 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 min-h-[42px] rounded-xl text-sm font-semibold text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-700 cursor-pointer"
          >
            {c.cancel}
          </button>
          <button
            id="drawing-save-btn"
            type="button"
            onClick={handleSave}
            className="flex items-center gap-2 px-5 min-h-[44px] rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm cursor-pointer"
          >
            <Check className="w-4 h-4" strokeWidth={2.5} />
            <span>{c.save}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState, useRef } from "react";

const CATEGORIES = ["上衣", "裤子", "裙子", "外套", "连衣裙", "鞋子", "配饰", "其他"];
const COLORS = ["红", "白", "黑", "黄", "蓝", "绿", "紫", "灰", "粉", "棕", "橙"];

interface AddItemModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (data: { file: File; category: string; color: string }) => Promise<void>;
}

export default function AddItemModal({ open, onClose, onAdd }: AddItemModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [category, setCategory] = useState("上衣");
  const [color, setColor] = useState("红");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      const reader = new FileReader();
      reader.onload = () => setPreview(reader.result as string);
      reader.readAsDataURL(f);
    }
  };

  const handleSubmit = async () => {
    if (!file) return;
    setUploading(true);
    await onAdd({ file, category, color });
    setUploading(false);
    setFile(null);
    setPreview(null);
    setCategory("上衣");
    setColor("红");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4" onClick={onClose}>
      <div
        className="bg-warm rounded-3xl w-full max-w-lg p-6 max-h-[85vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold text-amber-900 mb-4">添加衣服</h2>

        {/* Photo Upload */}
        <div className="mb-4">
          <p className="text-sm font-medium text-amber-800 mb-2">照片</p>
          {preview ? (
            <div className="relative w-full h-48 rounded-xl overflow-hidden bg-amber-100">
              <img src={preview} alt="预览" className="w-full h-full object-cover" />
              <button
                onClick={() => { setFile(null); setPreview(null); }}
                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 text-white text-xs"
              >
                ✕
              </button>
            </div>
          ) : (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-48 rounded-xl border-2 border-dashed border-amber-300 flex flex-col items-center justify-center gap-2 hover:border-amber-500 transition-colors"
            >
              <span className="text-3xl">📷</span>
              <span className="text-sm text-amber-600">点击上传照片</span>
            </button>
          )}
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
        </div>

        {/* Category */}
        <div className="mb-4">
          <p className="text-sm font-medium text-amber-800 mb-2">品类</p>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  category === c
                    ? "bg-amber-600 text-white"
                    : "bg-amber-100 text-amber-700 hover:bg-amber-200"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Color */}
        <div className="mb-6">
          <p className="text-sm font-medium text-amber-800 mb-2">颜色</p>
          <div className="flex flex-wrap gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  color === c
                    ? "bg-amber-600 text-white"
                    : "bg-amber-100 text-amber-700 hover:bg-amber-200"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={!file || uploading}
          className="w-full rounded-full bg-amber-600 text-white font-medium py-3 hover:bg-amber-700 transition-colors disabled:opacity-50"
        >
          {uploading ? "上传中..." : "添加"}
        </button>
      </div>
    </div>
  );
}

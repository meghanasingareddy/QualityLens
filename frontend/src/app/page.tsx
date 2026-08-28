"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UploadCloud, FileImage, Loader2 } from "lucide-react";
import { api } from "@/lib/api";

export default function Home() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [metadata, setMetadata] = useState({
    operator_name: "",
    batch_id: "",
    line_id: "",
    notes: "",
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (!selectedFile.type.startsWith('image/')) {
        setError('Please select an image file');
        return;
      }
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setError(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      if (!droppedFile.type.startsWith('image/')) {
        setError('Please drop an image file');
        return;
      }
      setFile(droppedFile);
      setPreview(URL.createObjectURL(droppedFile));
      setError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setIsUploading(true);
    setError(null);

    try {
      const result = await api.uploadInspection(file, metadata);
      router.push(`/inspect/${result.id}`);
    } catch (err: any) {
      setError(err.message || "Failed to upload inspection");
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-slate-900">PCB Defect Inspection</h1>
        <p className="text-slate-600">
          Upload a PCB image for AI-powered defect detection and analysis
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div 
          className="border-2 border-dashed border-slate-300 rounded-xl p-8 transition-colors hover:border-brand bg-white flex flex-col items-center justify-center cursor-pointer relative"
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => document.getElementById('file-upload')?.click()}
        >
          <input
            id="file-upload"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
          
          {preview ? (
            <div className="space-y-4 w-full flex flex-col items-center">
              <div className="relative w-full max-w-md aspect-video rounded-lg overflow-hidden border border-slate-200">
                <img src={preview} alt="Preview" className="object-contain w-full h-full bg-slate-50" />
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <FileImage className="w-4 h-4" />
                <span>{file?.name}</span>
                <span className="text-slate-400">({((file?.size || 0) / 1024 / 1024).toFixed(2)} MB)</span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center space-y-4 text-slate-500 py-12">
              <div className="p-4 bg-brand-light text-brand rounded-full">
                <UploadCloud className="w-8 h-8" />
              </div>
              <div className="text-center">
                <p className="font-medium text-slate-700">Click or drag to upload</p>
                <p className="text-sm mt-1">Supports PNG, JPG, JPEG</p>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="p-4 bg-red-50 text-red-700 rounded-lg text-sm border border-red-200">
            {error}
          </div>
        )}

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="font-semibold text-slate-800">Optional Metadata</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Operator Name</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand"
                value={metadata.operator_name}
                onChange={(e) => setMetadata({ ...metadata, operator_name: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Batch ID</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand"
                value={metadata.batch_id}
                onChange={(e) => setMetadata({ ...metadata, batch_id: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Line ID</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand"
                value={metadata.line_id}
                onChange={(e) => setMetadata({ ...metadata, line_id: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Notes</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand"
                value={metadata.notes}
                onChange={(e) => setMetadata({ ...metadata, notes: e.target.value })}
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={!file || isUploading}
          className="w-full py-3 px-4 bg-brand hover:bg-brand-dark text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isUploading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Analyzing PCB...
            </>
          ) : (
            "Upload & Analyze"
          )}
        </button>
      </form>
    </div>
  );
}

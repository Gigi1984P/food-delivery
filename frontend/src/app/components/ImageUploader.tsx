'use client';

import { useState, useRef } from 'react';

interface ImageUploaderProps {
  onUpload: (url: string) => void;
  currentUrl?: string | null;
  label?: string;
}

export default function ImageUploader({ onUpload, currentUrl, label = 'Bild hochladen' }: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(currentUrl || '');
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Lokale Preview
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);

    setUploading(true);
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token || ''}` },
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        onUpload(data.data.url);
        setPreview(data.data.url);
      } else {
        alert(data.error || 'Upload fehlgeschlagen');
        setPreview(currentUrl || '');
      }
    } catch (err) {
      alert('Netzwerkfehler beim Upload');
      setPreview(currentUrl || '');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium">{label}</label>
      <div
        onClick={() => inputRef.current?.click()}
        className="w-full h-40 border-2 border-dashed rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors bg-gray-100"
      >
        {preview ? (
          <img src={preview} alt="Preview" className="w-full h-full object-cover rounded-lg" />
        ) : (
          <div className="text-center">
            <p className="text-gray-500">{uploading ? 'Wird hochgeladen...' : 'Klicken zum Hochladen'}</p>
            <p className="text-xs text-gray-400">Max. 5MB</p>
          </div>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
        disabled={uploading}
      />
    </div>
  );
}

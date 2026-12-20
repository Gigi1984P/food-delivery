'use client';

import { useState } from 'react';
import { useUploadThing } from '@/lib/uploadthing';

interface ImageUploaderProps {
  onUpload: (url: string) => void;
  currentUrl?: string | null;
  label?: string;
}

export default function ImageUploader({ onUpload, currentUrl, label = 'Bild hochladen' }: ImageUploaderProps) {
  const [preview, setPreview] = useState(currentUrl || '');
  const [uploading, setUploading] = useState(false);

  const { startUpload } = useUploadThing('imageUploader', {
    onClientUploadComplete: (res) => {
      setUploading(false);
      if (res && res[0]) {
        setPreview(res[0].url);
        onUpload(res[0].url);
      }
    },
    onUploadError: (error) => {
      setUploading(false);
      alert(`Upload fehlgeschlagen: ${error.message}`);
    },
  });

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Lokale Preview
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);

    setUploading(true);
    await startUpload([file]);
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium">{label}</label>
      <label className="w-full h-40 border-2 border-dashed rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors bg-gray-100 overflow-hidden">
        {preview ? (
          <img src={preview} alt="Preview" className="w-full h-full object-cover" />
        ) : (
          <div className="text-center">
            <p className="text-gray-500">{uploading ? 'Wird hochgeladen...' : 'Klicken zum Hochladen'}</p>
            <p className="text-xs text-gray-400">Max. 4MB (JPG, PNG)</p>
          </div>
        )}
        <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" disabled={uploading} />
      </label>
    </div>
  );
}

"use client";

import { useCallback, useMemo, useState } from "react";
import { useDropzone } from "react-dropzone";

export default function FileUploadZone({
  accept,
  maxMB,
  onFileSelect,
  label,
}: {
  accept: Record<string, string[]>;
  maxMB: number;
  onFileSelect: (file: File) => void;
  label: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const maxBytes = useMemo(() => maxMB * 1024 * 1024, [maxMB]);

  const onDrop = useCallback(
    (accepted: File[], rejected: any[]) => {
      setError(null);
      if (rejected?.length) {
        setError("File not accepted. Check type/size.");
        return;
      }
      const file = accepted[0];
      if (!file) return;
      if (file.size > maxBytes) {
        setError(`File too large (max ${maxMB}MB).`);
        return;
      }
      onFileSelect(file);
    },
    [maxBytes, maxMB, onFileSelect],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    accept,
    maxSize: maxBytes,
  });

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-slate-700">{label}</p>
      <div
        {...getRootProps()}
        className={`cursor-pointer rounded-2xl border-2 border-dashed bg-slate-50 p-5 text-sm text-slate-600 transition-colors ${
          isDragActive ? "border-indigo-300 bg-indigo-50/40" : "border-slate-200 hover:border-indigo-300"
        }`}
      >
        <input {...getInputProps()} />
        <p className="font-medium text-slate-800">Drop a file here, or click to browse</p>
        <p className="mt-0.5 text-xs text-slate-500">Max {maxMB}MB</p>
      </div>
      {error ? <p className="text-xs text-rose-700">{error}</p> : null}
    </div>
  );
}


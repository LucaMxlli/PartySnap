"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Item = {
  name: string;
  kind: "image" | "video";
  url: string;
  mtime: number;
};

export function PartyClient() {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const [items, setItems] = useState<Item[]>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<{ current: number; total: number } | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<Item | null>(null);

  const fetchItems = useCallback(async () => {
    try {
      const res = await fetch("/api/photos", { cache: "no-store" });
      const data = await res.json();
      setItems(data.items ?? []);
    } catch {
      /* silent: gallery just keeps its last state */
    }
  }, []);

  // Load the gallery on start and refresh every 5s (live for all guests).
  useEffect(() => {
    fetchItems();
    const id = setInterval(fetchItems, 5000);
    return () => clearInterval(id);
  }, [fetchItems]);

  // Upload a single file via XHR so we can show real progress.
  function uploadOne(file: File, onProgress: (frac: number) => void) {
    return new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", `/api/upload?name=${encodeURIComponent(file.name)}`);
      xhr.setRequestHeader(
        "Content-Type",
        file.type || "application/octet-stream",
      );
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) onProgress(e.loaded / e.total);
      };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) resolve();
        else {
          let msg = "Upload failed.";
          try {
            msg = JSON.parse(xhr.responseText).error ?? msg;
          } catch {}
          reject(new Error(msg));
        }
      };
      xhr.onerror = () =>
        reject(new Error("No connection. Please try again."));
      xhr.send(file);
    });
  }

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList).filter(
      (f) => f.type.startsWith("image/") || f.type.startsWith("video/"),
    );
    if (files.length === 0) {
      setError("Please select photos or videos only.");
      return;
    }

    setError(null);
    setUploading(true);
    setProgress(0);

    try {
      for (let i = 0; i < files.length; i++) {
        setStatus({ current: i + 1, total: files.length });
        await uploadOne(files[i], (frac) => {
          // Overall progress across all files.
          setProgress(Math.round(((i + frac) / files.length) * 100));
        });
      }
      setProgress(100);
      await fetchItems();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setUploading(false);
      setStatus(null);
      // Reset inputs so the same file can be picked again.
      if (cameraInputRef.current) cameraInputRef.current.value = "";
      if (galleryInputRef.current) galleryInputRef.current.value = "";
    }
  }

  return (
    <div className="w-full">
      {/* Hidden inputs */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*,video/*"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {/* Big camera button */}
      <button
        onClick={() => cameraInputRef.current?.click()}
        disabled={uploading}
        className="group relative flex w-full items-center justify-center gap-3 rounded-3xl bg-gradient-to-br from-fuchsia-500 via-pink-500 to-rose-500 px-6 py-6 text-2xl font-bold text-white shadow-[0_10px_40px_-10px_rgba(244,63,94,0.7)] transition active:scale-[0.97] disabled:opacity-60"
      >
        <CameraIcon />
        Take a photo
      </button>

      {/* Secondary action: pick from gallery (videos too) */}
      <button
        onClick={() => galleryInputRef.current?.click()}
        disabled={uploading}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-6 py-3 text-sm font-medium text-neutral-300 transition active:scale-[0.98] disabled:opacity-60"
      >
        Upload a photo or video
      </button>

      {/* Progress */}
      {uploading && (
        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between text-xs text-neutral-400">
            <span>
              Uploading
              {status ? ` (${status.current}/${status.total})` : ""} …
            </span>
            <span>{progress}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-fuchsia-500 to-rose-500 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="mt-4 rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          {error}
        </div>
      )}

      {/* Gallery */}
      <div className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-neutral-200">
            Gallery
          </h2>
          <span className="text-sm text-neutral-500">
            {items.length} {items.length === 1 ? "post" : "posts"}
          </span>
        </div>

        {items.length === 0 ? (
          <p className="rounded-2xl border border-white/10 bg-white/5 px-4 py-10 text-center text-sm text-neutral-500">
            No photos yet. Be the first! 🎉
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {items.map((item) => (
              <button
                key={item.name}
                onClick={() => setLightbox(item)}
                className="relative aspect-square overflow-hidden rounded-2xl bg-neutral-800 ring-1 ring-white/10 transition active:scale-[0.97]"
              >
                {item.kind === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.url}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <>
                    <video
                      src={item.url}
                      preload="metadata"
                      muted
                      playsInline
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute bottom-1.5 right-1.5 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white">
                      ▶ Video
                    </span>
                  </>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox / full view */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
        >
          <button
            onClick={() => setLightbox(null)}
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-xl text-white"
            aria-label="Close"
          >
            ✕
          </button>
          {lightbox.kind === "image" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={lightbox.url}
              alt=""
              className="max-h-full max-w-full rounded-xl object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <video
              src={lightbox.url}
              controls
              autoPlay
              playsInline
              className="max-h-full max-w-full rounded-xl"
              onClick={(e) => e.stopPropagation()}
            />
          )}
        </div>
      )}
    </div>
  );
}

function CameraIcon() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  );
}

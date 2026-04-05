"use client";

import { useCallback, useRef, useState } from "react";
import ReactCrop, {
  centerCrop,
  convertToPixelCrop,
  makeAspectCrop,
  type Crop,
  type PixelCrop,
} from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";

import { createClient } from "@/utils/supabase/client";

const BUCKET = "products";
const OUTPUT_SIZE = 1024;
const WEBP_QUALITY = 0.92;

async function blobFromCrop(image: HTMLImageElement, crop: PixelCrop): Promise<Blob> {
  const scaleX = image.naturalWidth / image.width;
  const scaleY = image.naturalHeight / image.height;
  const sx = crop.x * scaleX;
  const sy = crop.y * scaleY;
  const sw = crop.width * scaleX;
  const sh = crop.height * scaleY;

  const canvas = document.createElement("canvas");
  canvas.width = OUTPUT_SIZE;
  canvas.height = OUTPUT_SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not available");
  ctx.drawImage(image, sx, sy, sw, sh, 0, 0, OUTPUT_SIZE, OUTPUT_SIZE);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", WEBP_QUALITY),
  );
  if (!blob) throw new Error("Could not encode WebP");
  return blob;
}

type Props = {
  /** Form field name for the public image URL submitted to the server action */
  name?: string;
};

export function AdminProductImageUpload({ name = "imageUrl" }: Props) {
  const [publicUrl, setPublicUrl] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [crop, setCrop] = useState<Crop>();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result as string);
      setModalOpen(true);
      setCrop(undefined);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const onImageLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    const { width, height } = img;
    if (width < 1 || height < 1) return;
    const c = centerCrop(makeAspectCrop({ unit: "%", width: 90 }, 1, width, height), width, height);
    setCrop(c);
  }, []);

  const closeModal = () => {
    setModalOpen(false);
    setPreview(null);
    setCrop(undefined);
  };

  const confirmCropAndUpload = async () => {
    const image = imgRef.current;
    if (!image || !crop) {
      setError("Adjust the square crop, then try again.");
      return;
    }
    const pixelCrop = convertToPixelCrop(crop, image.width, image.height);
    if (pixelCrop.width < 4 || pixelCrop.height < 4) {
      setError("Crop area is too small.");
      return;
    }

    setUploading(true);
    setError(null);
    try {
      const blob = await blobFromCrop(image, pixelCrop);
      const supabase = createClient();
      const path = `${crypto.randomUUID()}.webp`;
      const { data, error: upErr } = await supabase.storage.from(BUCKET).upload(path, blob, {
        contentType: "image/webp",
        cacheControl: "31536000",
        upsert: false,
      });
      if (upErr) {
        throw new Error(
          upErr.message +
            " — Create a public bucket named `products` and allow authenticated uploads (see docs/supabase-products-bucket.md).",
        );
      }
      const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(data.path);
      setPublicUrl(pub.publicUrl);
      closeModal();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2 sm:col-span-2">
      <input type="hidden" name={name} value={publicUrl} readOnly />

      <span className="block text-sm text-white/70">Product image</span>
      <p className="text-xs text-white/40">
        Square 1:1 crop, saved as 1024×1024 WebP to the <code className="rounded bg-white/10 px-1">products</code> bucket.
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          aria-label="Choose product image"
          onChange={onFileChange}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/10 px-5 py-2 text-sm font-medium text-[#D4AF37] transition hover:bg-[#D4AF37]/20"
        >
          Choose & crop image
        </button>
        {publicUrl ? (
          <span className="text-xs font-medium text-emerald-400/90">Image ready — will attach on create</span>
        ) : (
          <span className="text-xs text-white/35">Optional</span>
        )}
      </div>

      {error ? <p className="text-sm text-red-300/90">{error}</p> : null}

      {modalOpen && preview ? (
        <div
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center gap-4 bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Crop product image"
        >
          <div className="max-h-[75vh] max-w-full overflow-auto rounded-xl border border-white/10 bg-[#111] p-4">
            <ReactCrop
              crop={crop}
              aspect={1}
              onChange={(c) => setCrop(c)}
              className="max-w-full"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={imgRef}
                alt="Crop preview"
                src={preview}
                onLoad={onImageLoad}
                className="max-h-[65vh] max-w-full object-contain"
              />
            </ReactCrop>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              disabled={uploading}
              onClick={confirmCropAndUpload}
              className="rounded-full bg-[#D4AF37] px-6 py-2 text-sm font-semibold text-[#0A0A0A] disabled:opacity-50"
            >
              {uploading ? "Uploading…" : "Upload 1024×1024 WebP"}
            </button>
            <button
              type="button"
              disabled={uploading}
              onClick={closeModal}
              className="rounded-full border border-white/20 px-6 py-2 text-sm text-white/80 hover:bg-white/5"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

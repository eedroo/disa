"use client";

import { useRef, useState } from "react";
import { checkVideo, type VideoRules } from "@/lib/video-rules";
import { uploadFile } from "./upload";
import { buttonClass } from "./ui";

type Props = {
  /** Also accept animated GIFs (images only) */
  allowGif?: boolean;
  /** SEO base name for the stored file */
  name: string;
  folder: string;
  kind?: "image" | "video";
  storage: "blob" | "local";
  label?: string;
  multiple?: boolean;
  /** Size, length and orientation limits checked before a video uploads */
  videoRules?: VideoRules;
  /** Called once per uploaded file */
  onUploaded: (url: string, file: File) => Promise<void> | void;
};

/** File picker that uploads straight away and reports progress. */
export function MediaUpload({ name, folder, kind = "image", storage, label, multiple, allowGif, videoRules, onUploaded }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handle(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    try {
      for (const [i, file] of [...files].entries()) {
        if (kind === "image" && !file.type.startsWith("image/")) throw new Error("Please choose a photo (JPG, PNG or WebP).");
        if (file.type === "image/gif" && !allowGif) throw new Error("GIFs are not accepted here. Please choose a photo.");
        if (file.type === "image/gif" && file.size > 8 * 1024 * 1024) throw new Error("This GIF is over 8 MB and would slow the website down. Please use a lighter one.");
        if (kind === "video" && !file.type.startsWith("video/")) throw new Error("Please choose a video (MP4).");
        if (kind === "video" && videoRules) {
          setProgress(0);
          await checkVideo(file, videoRules);
        }
        setProgress(0);
        const url = await uploadFile(file, {
          folder,
          name: multiple && files.length > 1 ? `${name}-${i + 1}` : name,
          storage,
          onProgress: setProgress,
        });
        await onUploaded(url, file);
      }
    } catch (err) {
      setError((err as Error).message || "Upload failed.");
    } finally {
      setProgress(null);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div>
      <input
        ref={input}
        type="file"
        hidden
        multiple={multiple}
        accept={kind === "image" ? `image/jpeg,image/png,image/webp,image/avif${allowGif ? ",image/gif" : ""}` : "video/mp4,video/webm"}
        onChange={(e) => handle(e.target.files)}
      />
      <button type="button" disabled={progress !== null} onClick={() => input.current?.click()} className={buttonClass.secondary}>
        {progress !== null ? (progress > 0 && progress < 100 ? `Uploading… ${Math.round(progress)}%` : "Uploading…") : (label ?? (kind === "image" ? "Upload photo" : "Upload video"))}
      </button>
      {error && <p className="mt-2 text-xs text-red-800">{error}</p>}
    </div>
  );
}

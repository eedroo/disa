/**
 * Video specs shown in the backoffice and checked in the browser before upload.
 * "background": full-width section videos (photo is the cover).
 * "clip": short "living photo" loops in the home gallery preview.
 */
export type VideoKind = "background" | "backgroundMobile" | "clip";

export type VideoRules = {
  maxSeconds: number;
  maxMB: number;
  orientation: "landscape" | "portrait";
  /** One line for the backoffice */
  summary: string;
};

export const VIDEO_RULES: Record<VideoKind, VideoRules> = {
  background: {
    maxSeconds: 30,
    maxMB: 12,
    orientation: "landscape",
    summary: "MP4 (H.264), no sound · horizontal 16:9, ideally 1920×1080 · 8–20 s seamless loop · max 30 s and 12 MB.",
  },
  backgroundMobile: {
    maxSeconds: 30,
    maxMB: 12,
    orientation: "portrait",
    summary: "Optional version for phones · vertical 9:16, ideally 1080×1920 · max 30 s and 12 MB.",
  },
  clip: {
    maxSeconds: 15,
    maxMB: 6,
    orientation: "portrait",
    summary: "MP4 (H.264), no sound · vertical 3:4, ideally 1080×1440 · 3–8 s loop · max 15 s and 6 MB. Plays instead of the photo; the photo shows while it loads.",
  },
};

/** Reads a video's length and size in the browser; rejects what the site can't play or would be too heavy. */
export function checkVideo(file: File, rules: VideoRules): Promise<void> {
  const mb = file.size / (1024 * 1024);
  if (!/^video\/(mp4|webm)$/.test(file.type)) {
    return Promise.reject(
      new Error(`“${file.name}” is not an MP4. Please export the video as MP4 (H.264) — iPhone .mov files need to be converted first.`),
    );
  }
  if (mb > rules.maxMB) {
    return Promise.reject(
      new Error(`This video is ${mb.toFixed(1)} MB; the maximum here is ${rules.maxMB} MB. Shorten it or export it at a lower quality.`),
    );
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const v = document.createElement("video");
    v.preload = "metadata";
    v.muted = true;
    const done = (err?: Error) => {
      URL.revokeObjectURL(url);
      if (err) reject(err);
      else resolve();
    };
    v.onloadedmetadata = () => {
      const { duration, videoWidth: w, videoHeight: h } = v;
      if (Number.isFinite(duration) && duration > rules.maxSeconds + 0.5) {
        return done(new Error(`This video is ${Math.round(duration)} seconds long; the maximum here is ${rules.maxSeconds} seconds.`));
      }
      if (w && h && rules.orientation === "portrait" && w > h) {
        return done(new Error(`This video is horizontal (${w}×${h}); this space needs a vertical video, so it would be heavily cropped.`));
      }
      if (w && h && rules.orientation === "landscape" && h > w) {
        return done(new Error(`This video is vertical (${w}×${h}); this space needs a horizontal video. Use “Phone version” for vertical videos.`));
      }
      done();
    };
    v.onerror = () => done(new Error("This video can’t be played in a web browser. Please export it as MP4 (H.264)."));
    v.src = url;
  });
}

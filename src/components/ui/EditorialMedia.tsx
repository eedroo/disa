import { resolveVideo, type ImageContent } from "@/lib/images";
import { getMediaOverrides } from "@/lib/media-slots";
import { BackgroundVideo } from "./BackgroundVideo";
import { EditorialImage } from "./EditorialImage";

type Props = {
  image: ImageContent;
  className?: string;
  sizes?: string;
  tone?: "light" | "dark";
};

/**
 * A photo that can be replaced by a short looping video: the video saved in
 * the backoffice for the slot (or /public/videos/<slot>.mp4) plays on top of
 * the photo, which stays as its cover while it loads.
 */
export async function EditorialMedia({ image, className = "", sizes, tone }: Props) {
  const override = image.slot ? (await getMediaOverrides()).get(image.slot) : undefined;
  const video = override?.video_url ? { src: override.video_url, mobileSrc: null } : image.slot ? resolveVideo(image.slot) : null;
  if (!video) return <EditorialImage image={image} className={className} sizes={sizes} tone={tone} />;

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <EditorialImage image={image} sizes={sizes} tone={tone} className="absolute inset-0" />
      <BackgroundVideo video={{ src: video.src, mobileSrc: null }} lazy className="absolute inset-0" />
    </div>
  );
}

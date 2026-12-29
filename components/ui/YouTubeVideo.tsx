import { getYouTubeId, youTubeEmbedUrl } from '../../lib/youtube';

/** Embedded YouTube player. Shows nothing when the link is not a YouTube video. */
export default function YouTubeVideo({ url, title }: { url?: string; title: string }) {
  const id = getYouTubeId(url);
  if (!id) return null;
  return (
    <div className="aspect-video w-full overflow-hidden rounded-2xl bg-gray-200 print:hidden">
      <iframe
        className="h-full w-full"
        src={youTubeEmbedUrl(id)}
        title={title}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}

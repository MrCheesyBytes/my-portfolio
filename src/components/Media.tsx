import { hasMedia, showEmptySlots } from '@/lib/media';
import Clip from './Clip';

function Empty({ file }: { file: string }) {
  return <div className="empty-slot">Add public/media/{file}</div>;
}

export const slotVisible = (file: string) => hasMedia(file) || showEmptySlots;

export function Picture({ file, alt }: { file: string; alt: string }) {
  if (!hasMedia(file)) return showEmptySlots ? <Empty file={file} /> : null;
  return <img src={`/media/${file}`} alt={alt} loading="lazy" decoding="async" />;
}

export function Video({ name, loop }: { name: string; loop?: boolean }) {
  const poster = hasMedia(`${name}.jpg`) ? `/media/${name}.jpg` : undefined;
  if (hasMedia(`${name}.mp4`)) return <Clip src={`/media/${name}.mp4`} poster={poster} loop={loop} />;
  if (poster) return <img src={poster} alt="" loading="lazy" />;
  return showEmptySlots ? <Empty file={`${name}.mp4`} /> : null;
}

export const videoVisible = (name: string) => slotVisible(`${name}.mp4`) || hasMedia(`${name}.jpg`);

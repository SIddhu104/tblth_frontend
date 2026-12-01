import React from 'react';
import { ArrowUpRight, Play, Youtube } from 'lucide-react';
import '../styles/components/VideoCard.css';
export function youtubeId(value = '') {
  try {
    const url = new URL(value);
    if (url.hostname.includes('youtu.be')) return url.pathname.slice(1).split('/')[0];
    if (url.hostname.includes('youtube.com')) {
      if (url.pathname === '/watch') return url.searchParams.get('v');
      const m = url.pathname.match(/\/(embed|shorts|live)\/([^/?]+)/); return m?.[2] || null;
    }
  } catch {}
  return null;
}
export default function VideoCard({ video }) {
  const id = youtubeId(video.url || video.videoUrl || '');
  const thumbnail = video.thumbnailUrl || (id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : '');
  const watchUrl = id ? `https://www.youtube.com/watch?v=${id}` : video.url;
  return <article className="youtube-card">
    <a className="youtube-thumb" href={watchUrl} target="_blank" rel="noopener noreferrer" aria-label={`Watch ${video.title} on YouTube`}>
      {thumbnail ? <img src={thumbnail} alt="" loading="lazy"/> : <div className="thumb-placeholder"><Youtube size={34}/></div>}
      <span className="play-orb"><Play size={19} fill="currentColor"/></span><span className="video-badge"><Youtube size={13}/> YOUTUBE</span>
    </a>
    <div className="youtube-card-body"><div className="youtube-meta"><span>{video.category || 'MARKET EDUCATION'}</span><span>FREE VIDEO</span></div><h3>{video.title}</h3><p>{video.description || 'Trading education and market insights from the academy.'}</p><a className="text-link" href={watchUrl} target="_blank" rel="noopener noreferrer">Watch on YouTube <ArrowUpRight size={15}/></a></div>
  </article>;
}

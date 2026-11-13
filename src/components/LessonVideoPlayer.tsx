import React from 'react';
import { ExternalLink, PlayCircle, Tv } from 'lucide-react';
import type { VideoResource } from '../types';

interface LessonVideoPlayerProps {
  video: VideoResource;
}

export const LessonVideoPlayer: React.FC<LessonVideoPlayerProps> = ({ video }) => {
  if (!video || !video.youtubeId) return null;

  let embedId = video.youtubeId.trim();
  if (embedId.includes('v=')) {
    embedId = embedId.split('v=')[1].split('&')[0];
  } else if (embedId.includes('youtu.be/')) {
    embedId = embedId.split('youtu.be/')[1].split('?')[0];
  }

  const embedUrl = `https://www.youtube-nocookie.com/embed/${embedId}?rel=0&modestbranding=1`;
  const directWatchUrl = `https://www.youtube.com/watch?v=${embedId}`;

  return (
    <div
      style={{
        background: '#ffffff',
        border: '1.5px solid #edf0f5',
        borderRadius: '16px',
        overflow: 'hidden',
        marginTop: '20px',
        boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
      }}
    >
      <div
        style={{
          padding: '14px 18px',
          background: '#fafbfc',
          borderBottom: '1px solid #edf0f5',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Tv size={16} className="text-red-500 flex-shrink-0" />
          <h4 style={{ font: '800 14px Nunito, sans-serif', margin: 0, color: '#1e293b' }}>
            {video.title}
          </h4>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {video.channel && (
            <span
              style={{
                fontSize: '10px',
                fontWeight: 700,
                color: '#64748b',
                background: '#f1f5f9',
                padding: '3px 8px',
                borderRadius: '6px',
              }}
            >
              {video.channel}
            </span>
          )}
          <a
            href={directWatchUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '10px',
              fontWeight: 750,
              color: '#dc2626',
              textDecoration: 'none',
              padding: '3px 8px',
              borderRadius: '6px',
              background: '#fef2f2',
              border: '1px solid #fee2e2',
            }}
          >
            Watch on YouTube <ExternalLink size={11} />
          </a>
        </div>
      </div>

      <div style={{ position: 'relative', width: '100%', paddingTop: '56.25%', background: '#0f172a' }}>
        <iframe
          src={embedUrl}
          title={video.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 0 }}
        />
      </div>

      {video.description && (
        <div style={{ padding: '12px 18px', fontSize: '11px', color: '#475569', lineHeight: 1.6, background: '#f8fafc' }}>
          <b>Key Concepts to Watch For:</b> {video.description}
        </div>
      )}
    </div>
  );
};

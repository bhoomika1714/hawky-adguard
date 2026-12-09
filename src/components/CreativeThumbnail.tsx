import React from 'react';
import { Film, Image as ImageIcon } from 'lucide-react';
import { Creative } from '../types';

interface Props {
  creative: Pick<
    Creative,
    'mediaType' | 'mediaUrl' | 'thumbnailSpec' | 'language' | 'headline'
  >;
  compact?: boolean;
}

export const CreativeThumbnail: React.FC<Props> = ({ creative, compact }) => {
  const { mediaType, mediaUrl, thumbnailSpec, language } = creative;

  if (mediaUrl) {
    return (
      <div className={`thumb-wrap ${compact ? 'thumb-compact' : 'thumb-large'}`}>
        {mediaType === 'Video' ? (
          <video src={mediaUrl} controls={!compact} muted className="thumb-media" />
        ) : (
          <img src={mediaUrl} alt={thumbnailSpec.gameTitle} className="thumb-media" />
        )}
        <span className="thumb-type-tag">
          {mediaType === 'Video' ? <Film size={11} /> : <ImageIcon size={11} />}
          {mediaType}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`thumb-wrap thumb-generated ${compact ? 'thumb-compact' : 'thumb-large'}`}
      style={{ background: thumbnailSpec.bgGradient }}
    >
      <div className="thumb-top-row">
        <span
          className="thumb-badge"
          style={{
            borderColor: thumbnailSpec.accentColor,
            color: '#fff',
            background: 'rgba(15, 23, 42, 0.55)',
          }}
        >
          {thumbnailSpec.badge}
        </span>
        <span className="thumb-lang-pill">{language}</span>
      </div>

      <div className="thumb-center">
        <div className="thumb-game">{thumbnailSpec.gameTitle}</div>
        {!compact && <div className="thumb-sub">{thumbnailSpec.subtitle}</div>}
      </div>

      <div className="thumb-bottom-row">
        <span className="thumb-type-tag">
          {mediaType === 'Video' ? <Film size={11} /> : <ImageIcon size={11} />}
          {mediaType}
        </span>
        {!compact && <span className="thumb-demo-label">Ad Creative Preview</span>}
      </div>
    </div>
  );
};


import React from 'react';
import '../styles/MediaGrid.css';

export default function MediaGrid() {
  // Dados de exemplo (depois virá da API)
  const mediaList = [
    { id: 1, title: 'Video 1', thumb: '🎬' },
    { id: 2, title: 'Video 2', thumb: '🎥' },
    { id: 3, title: 'Video 3', thumb: '📽️' },
    { id: 4, title: 'Video 4', thumb: '🎞️' },
    { id: 5, title: 'Video 5', thumb: '🎬' },
    { id: 6, title: 'Video 6', thumb: '🎥' },
  ];

  return (
    <div className="media-grid-container">
      <h2>Recently Added</h2>
      <div className="media-grid">
        {mediaList.map((media) => (
          <div key={media.id} className="media-card">
            <div className="media-thumbnail">
              <span className="thumb-icon">{media.thumb}</span>
            </div>
            <h3>{media.title}</h3>
          </div>
        ))}
      </div>
    </div>
  );
}
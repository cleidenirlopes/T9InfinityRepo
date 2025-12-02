import React from 'react';
import '../styles/Header.css';

export default function Header() {
  return (
    <header className="header">
      <div className="header-container">
        <div className="logo">
          <h1>🎬 MediaCenter</h1>
        </div>
        
        <nav className="nav-menu">
          <ul>
            <li><a href="/">Home</a></li>
            <li><a href="/trending">Trending</a></li>
            <li><a href="/activity">Activity</a></li>
            <li><a href="/profile">Profile</a></li>
          </ul>
        </nav>

        <div className="search-bar">
          <input 
            type="text" 
            placeholder="Search media..." 
            className="search-input"
          />
        </div>
      </div>
    </header>
  );
}
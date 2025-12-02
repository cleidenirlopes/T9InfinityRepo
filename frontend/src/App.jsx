import React from 'react';
import Header from './components/Header';
import MediaGrid from './components/MediaGrid';
import './App.css';

export default function App() {
  return (
    <div className="app">
      <Header />
      <main className="main-content">
        <MediaGrid />
      </main>
    </div>
  );
}
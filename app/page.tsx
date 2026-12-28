'use client';
import { useEffect } from 'react';
export default function Home() {
  useEffect(() => {
    if (!document.getElementById('house-script')) {
      const s = document.createElement('script');
      s.type = 'module';
      s.id = 'house-script';
      s.src = '/game.js?v=7';
      document.body.appendChild(s);
    }
  }, []);
  return (
    <main id="game">
      <div id="boot">THE LAST HOUSE</div>
    </main>
  );
}

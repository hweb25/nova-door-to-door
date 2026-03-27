import React from 'react';

interface LogoProps {
  className?: string;
  height?: number;
}

const AzirmLogo: React.FC<LogoProps> = ({ className = '', height = 40 }) => {
  return (
    <svg 
      viewBox="0 0 371 132" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ height: `${height}px`, width: 'auto' }}
    >
      <defs>
        <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" style={{ stopColor: '#b577c8' }}/>
          <stop offset="100%" style={{ stopColor: '#6c73d1' }}/>
        </linearGradient>
        <linearGradient id="gradient2" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" style={{ stopColor: '#9f5baf' }}/>
          <stop offset="100%" style={{ stopColor: '#7f73de' }}/>
        </linearGradient>
      </defs>
      <g fill="none" fillRule="evenodd">
        <path d="M194.5 46l18.5-46h16l-26 58h-17l-26-58h16l18.5 46z" fill="url(#gradient2)"/>
        <path d="M267 0h-42v58h16v-17h26v-15h-26v-11h26V0z" fill="url(#gradient2)"/>
        <path d="M275 0h16v58h-16z" fill="url(#gradient2)"/>
        <path d="M339 0h-14l-30 58h17l6-12h28l6 12h17l-30-58zm-15 32l9-18 9 18h-18z" fill="url(#gradient2)"/>
        <path d="M222 73v16h-28v11h28v15h-28v17h-16v-59z" fill="#000"/>
        <path d="M268 73c15 0 23 7 23 19 0 7-4 12-10 15l13 25h-18l-11-22h-13v22h-16v-59h32zm-16 14v11h15c5 0 8-2 8-6s-3-5-8-5h-15z" fill="#000"/>
        <path d="M323 103c0 4 2 7 6 7 5 0 7-3 7-7V73h15v30c0 11-8 18-22 18s-22-7-22-18V73h16v30z" fill="#000"/>
        <path d="M371 132h-16v-17l-22-42h16l14 28 14-28h16l-22 42v17z" fill="#000"/>
        <path d="M68 37c12 18 12 38 0 56-11 18-31 26-49 19-18-6-29-24-26-42 2-16 12-29 17-44l16-4 20 3c7 4 15 7 22 12z" fill="url(#gradient1)"/>
        <circle cx="48" cy="35" r="5" fill="#fff"/>
        <circle cx="48" cy="37" r="2" fill="#443c9c"/>
        <circle cx="39" cy="30" r="2" fill="#443c9c"/>
        <circle cx="39" cy="25" r="2" fill="#443c9c"/>
        <path d="M62 90a14 14 0 01-28 0c0-8 6-14 14-14s14 6 14 14z" fill="#c35091"/>
        <circle cx="57" cy="90" r="3" fill="#fff"/>
        <circle cx="47" cy="83" r="2" fill="#fff"/>
        <path d="M28 87c-14-20-13-42 0-62 14-21 38-30 59-22 22 7 35 29 32 50-3 20-15 35-21 53l-19 5-25-3c-8-6-18-12-26-21z" fill="url(#gradient1)"/>
        <circle cx="51" cy="35" r="5" fill="#fff"/>
        <circle cx="51" cy="37" r="2" fill="#443c9c"/>
        <circle cx="63" cy="30" r="2" fill="#443c9c"/>
        <circle cx="63" cy="25" r="2" fill="#443c9c"/>
        <path d="M31 100a17 17 0 1134 0c0 9-8 17-17 17s-17-8-17-17z" fill="#c35091"/>
        <circle cx="40" cy="99" r="3" fill="#fff"/>
        <circle cx="48" cy="92" r="2" fill="#fff"/>
      </g>
    </svg>
  );
};

export default AzirmLogo;
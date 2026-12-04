import React, { useState } from 'react';

const isUsableUrl = (value) => typeof value === 'string' && /^(https?:\/\/|\/)/.test(value);

export default function UserAvatar({ name, src, size = 40, bgClass = 'bg-emerald-600', className = '' }) {
  const [failed, setFailed] = useState(false);
  const initial = (String(name || '?').trim()[0] || '?').toUpperCase();
  const style = { width: size, height: size };

  if (isUsableUrl(src) && !failed) {
    return (
      <img
        src={src}
        alt=""
        style={style}
        onError={() => setFailed(true)}
        className={`rounded-full object-cover shrink-0 ${className}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      style={{ ...style, fontSize: Math.max(12, Math.round(size * 0.42)) }}
      className={`rounded-full ${bgClass} text-white font-extrabold flex items-center justify-center shrink-0 ${className}`}
    >
      {initial}
    </span>
  );
}
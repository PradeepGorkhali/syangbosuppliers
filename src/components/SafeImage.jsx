import React, { useState } from 'react';
import { Laptop } from 'lucide-react';

export default function SafeImage({ src, alt, className = '', fallbackLabel = 'Syangbo Hardware' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={`bg-slate-100 flex flex-col items-center justify-center text-slate-400 p-4 ${className}`}>
        <Laptop className="w-8 h-8 mb-1.5 text-slate-400" strokeWidth={1.5} />
        <span className="text-xs font-medium text-slate-500 text-center line-clamp-1">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || fallbackLabel}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

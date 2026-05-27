import { useState } from 'react';

interface TestimonialCardProps {
  quote: string;
  author: string;
  role: string;
  avatar: string;
  rating?: number;
  className?: string;
}

export function TestimonialCard({ quote, author, role, avatar, rating = 5, className = '' }: TestimonialCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div
      className={`perspective-1000 cursor-pointer ${className}`}
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <div
        className="relative w-full h-full transition-transform duration-500"
        style={{
          transformStyle: 'preserve-3d',
          transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0)',
        }}
      >
        {/* Front */}
        <div
          className="absolute inset-0 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <div className="flex items-center gap-1 mb-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <svg key={i} className={`w-4 h-4 ${i < rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200'}`} viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
          </div>
          <p className="text-sm text-slate-600 leading-relaxed mb-4">"{quote}"</p>
          <div className="flex items-center gap-3 mt-auto pt-4 border-t border-slate-100">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white text-sm font-bold">
              {avatar}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">{author}</p>
              <p className="text-xs text-slate-500">{role}</p>
            </div>
          </div>
        </div>
        {/* Back */}
        <div
          className="absolute inset-0 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 flex items-center justify-center text-white"
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          <div className="text-center">
            <p className="text-3xl mb-2">🌿</p>
            <p className="font-display font-bold text-lg">FoodBridge</p>
            <p className="text-sm text-green-100 mt-1">Junte-se a nós</p>
          </div>
        </div>
      </div>
    </div>
  );
}

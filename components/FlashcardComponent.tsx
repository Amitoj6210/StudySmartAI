
import React, { useState } from 'react';
import { Flashcard } from '../types';

interface FlashcardProps {
  card: Flashcard;
}

export const FlashcardComponent: React.FC<FlashcardProps> = ({ card }) => {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div 
      className={`relative w-full h-80 cursor-pointer perspective-2000 group ${isFlipped ? 'flashcard-flipped' : ''}`}
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <div className="flashcard-inner relative w-full h-full duration-700 shadow-2xl">
        {/* Front */}
        <div className="flashcard-front absolute inset-0 bg-slate-900 border-2 border-white/5 flex items-center justify-center p-10 rounded-[32px] group-hover:border-indigo-500/30 transition-colors">
          <div className="text-center">
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-500 mb-6 block">Target Query</span>
            <p className="text-xl font-black text-white leading-tight tracking-tight uppercase">{card.question}</p>
          </div>
        </div>
        
        {/* Back */}
        <div className="flashcard-back absolute inset-0 bg-indigo-600 flex items-center justify-center p-10 rounded-[32px] shadow-[0_0_50px_-10px_rgba(79,70,229,0.5)]">
          <div className="text-center text-white">
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-200 mb-6 block">Core Data</span>
            <p className="text-xl font-bold leading-relaxed">{card.answer}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

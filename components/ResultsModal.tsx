import React, { useEffect, useState } from 'react';
import { Character, Rarity } from '../types';
import { X, Star } from 'lucide-react';

interface ResultsModalProps {
  results: (Character & { isNew?: boolean })[];
  onClose: () => void;
}

export const ResultsModal: React.FC<ResultsModalProps> = ({ results, onClose }) => {
  const [visibleCount, setVisibleCount] = useState(0);
  const [isSkipped, setIsSkipped] = useState(false);

  // Sequential reveal effect
  useEffect(() => {
    if (isSkipped) {
      setVisibleCount(results.length);
      return;
    }
    
    if (visibleCount < results.length) {
      const timeout = setTimeout(() => {
        setVisibleCount(prev => prev + 1);
      }, 150); // Speed of reveal
      return () => clearTimeout(timeout);
    }
  }, [visibleCount, results.length, isSkipped]);

  const handleContainerClick = () => {
    if (!isSkipped && visibleCount < results.length) {
      setIsSkipped(true);
    } else {
      onClose();
    }
  };

  const getRarityColor = (rarity: Rarity) => {
    switch (rarity) {
      case Rarity.FIVE_STAR: return 'bg-yellow-500 shadow-[0_0_30px_rgba(234,179,8,0.6)] border-yellow-300';
      case Rarity.FOUR_STAR: return 'bg-purple-600 shadow-[0_0_20px_rgba(147,51,234,0.5)] border-purple-400';
      default: return 'bg-blue-500 border-blue-400';
    }
  };

  const getRarityBg = (rarity: Rarity) => {
    switch (rarity) {
        case Rarity.FIVE_STAR: return 'from-yellow-900/80 to-yellow-600/20';
        case Rarity.FOUR_STAR: return 'from-purple-900/80 to-purple-600/20';
        default: return 'from-blue-900/80 to-blue-600/20';
      }
  }

  // Count max rarity for sound/overall effect (visual only here)
  const maxRarity = Math.max(...results.map(c => c.rarity));

  return (
    <div 
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm animate-in fade-in duration-300 cursor-pointer"
        onClick={handleContainerClick}
    >
      <div className="relative w-full max-w-6xl p-8 flex flex-col items-center cursor-default">
        
        {/* Skip/Close Button */}
        <div className="absolute top-0 right-0 md:top-4 md:right-8 z-50 flex gap-4">
             {!isSkipped && visibleCount < results.length && (
                 <button 
                    onClick={(e) => { e.stopPropagation(); setIsSkipped(true); }}
                    className="text-white/50 hover:text-white uppercase tracking-widest text-sm font-bold px-4 py-2 rounded-full hover:bg-white/10 transition-all"
                 >
                     Skip Animation
                 </button>
             )}
             <button 
                onClick={(e) => { e.stopPropagation(); onClose(); }} 
                className="bg-white/10 hover:bg-white/20 rounded-full p-2 text-white transition-colors"
             >
                <X className="w-8 h-8" />
             </button>
        </div>

        {/* Meteor Effect Background (Simplified) */}
        {maxRarity === 5 && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                 <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-yellow-500/10 blur-[100px] rounded-full animate-pulse" />
            </div>
        )}

        {/* Cards Grid */}
        <div className="flex flex-wrap justify-center gap-4 w-full" onClick={(e) => e.stopPropagation()}>
          {results.map((char, index) => (
            <div 
                key={`${char.id}-${index}`}
                className={`
                    relative w-32 h-96 md:w-40 md:h-[400px] rounded-t-xl border-b-4 
                    transition-all duration-500 transform origin-bottom
                    ${index < visibleCount ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-90 translate-y-10'}
                    ${getRarityColor(char.rarity)}
                    border-b-white/50
                    overflow-hidden
                    shadow-lg
                `}
                onClick={handleContainerClick} // Ensure clicking a card also progresses
            >
                {/* Inner Card Design */}
                <div className={`absolute inset-0 bg-gradient-to-b ${getRarityBg(char.rarity)}`}>
                    {/* Fake Character Image */}
                    <div className="w-full h-3/4 mt-4 flex items-center justify-center">
                        {/* Silhouette or Icon */}
                         <div className={`w-24 h-24 rounded-full flex items-center justify-center text-4xl font-bold text-white/20 border-4 border-white/10
                             ${char.rarity === 5 ? 'bg-yellow-400/20' : 'bg-black/20'}
                         `}>
                             {char.name.charAt(0)}
                         </div>
                    </div>

                    {/* Info */}
                    <div className="absolute bottom-0 w-full p-3 bg-black/60 backdrop-blur-md text-center">
                        <div className="flex justify-center mb-1">
                             {Array.from({length: char.rarity}).map((_, i) => (
                                 <Star key={i} className={`w-3 h-3 ${char.rarity === 5 ? 'fill-yellow-400 text-yellow-400' : (char.rarity === 4 ? 'fill-purple-400 text-purple-400' : 'fill-blue-400 text-blue-400')}`} />
                             ))}
                        </div>
                        <p className={`text-sm font-bold text-white truncate ${char.rarity === 5 ? 'animate-pulse' : ''}`}>{char.name}</p>
                        {char.isNew && <span className="text-[10px] uppercase bg-red-500 text-white px-1 rounded absolute -top-2 right-2 shadow-sm">New</span>}
                    </div>
                </div>

                {/* Shine Effect for 5 stars */}
                {char.rarity === 5 && (
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/30 to-transparent -translate-x-full animate-shine" />
                )}
            </div>
          ))}
        </div>

        {/* Action Hint */}
        <div className={`mt-12 text-white/50 transition-opacity duration-500 ${visibleCount === results.length ? 'opacity-100 animate-bounce' : 'opacity-0'}`}>
            Click anywhere to close
        </div>
      </div>
    </div>
  );
};
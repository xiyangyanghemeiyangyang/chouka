import React from 'react';
import { Banner, Rarity } from '../types';
import { Sparkles, Info } from 'lucide-react';

interface BannerCardProps {
  banner: Banner;
  onGenerateNew: () => void;
  isGenerating: boolean;
}

export const BannerCard: React.FC<BannerCardProps> = ({ banner, onGenerateNew, isGenerating }) => {
  return (
    <div className="relative w-full max-w-4xl mx-auto rounded-xl overflow-hidden shadow-2xl border border-slate-700 group">
      {/* Background Gradient */}
      <div className={`absolute inset-0 bg-gradient-to-br ${banner.themeColor} opacity-80`} />
      
      {/* Texture Overlay */}
      <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]" />

      {/* Content Container */}
      <div className="relative p-8 md:p-12 flex flex-col md:flex-row items-center md:items-end justify-between min-h-[400px] z-10">
        
        {/* Character Art Placeholder */}
        <div className="absolute right-0 bottom-0 w-3/4 h-full pointer-events-none opacity-50 md:opacity-80">
           <img 
            src={`https://picsum.photos/seed/${banner.featuredFiveStar.name.replace(/\s/g, '')}/800/800`} 
            alt="Character" 
            className="object-contain w-full h-full mask-image-linear-gradient" 
            style={{ maskImage: 'linear-gradient(to left, black 50%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to left, black 50%, transparent 100%)' }}
           />
        </div>

        {/* Text Content */}
        <div className="w-full md:w-1/2 space-y-4">
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-yellow-500/20 border border-yellow-500/50 text-yellow-200 text-xs font-bold uppercase tracking-widest">
               <Sparkles className="w-3 h-3 mr-2" /> Event Wish
            </div>
            
            <h1 className="text-5xl md:text-6xl font-display font-bold text-white drop-shadow-lg leading-tight">
              {banner.title}
            </h1>
            
            <div className="bg-black/40 backdrop-blur-md p-4 rounded-lg border-l-4 border-yellow-500">
                <h2 className="text-2xl font-bold text-yellow-400 flex items-center">
                    {banner.featuredFiveStar.name}
                    <span className="ml-2 text-xs bg-yellow-600 text-white px-2 py-0.5 rounded">UP</span>
                </h2>
                <p className="text-slate-300 text-sm mt-1">{banner.featuredFiveStar.description}</p>
                <div className="flex gap-2 mt-2">
                    {banner.featuredFourStars.map(c => (
                        <span key={c.id} className="text-xs text-purple-300 bg-purple-900/50 px-2 py-1 rounded border border-purple-500/30">
                            {c.name}
                        </span>
                    ))}
                </div>
            </div>

            <p className="text-slate-400 text-sm italic opacity-80 max-w-md">
               {banner.description}
            </p>
        </div>

        {/* AI Gen Button */}
        <div className="absolute top-4 right-4">
             <button 
                onClick={onGenerateNew}
                disabled={isGenerating}
                className="bg-white/10 hover:bg-white/20 backdrop-blur text-white px-4 py-2 rounded-full text-sm font-semibold transition-all border border-white/10 flex items-center gap-2 disabled:opacity-50"
             >
                {isGenerating ? (
                    <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Dreaming...
                    </>
                ) : (
                    <>
                    <Sparkles className="w-4 h-4" />
                    Generate New Theme
                    </>
                )}
             </button>
        </div>
      </div>
    </div>
  );
};
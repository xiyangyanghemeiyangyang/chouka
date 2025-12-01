import React, { useState, useEffect } from 'react';
import { Banner, Character, PityState, UserState, PullResult, Rarity } from './types';
import { performSinglePull, performMultiPull } from './services/gachaLogic';
import { generateBanner, DEFAULT_BANNER } from './services/geminiService';
import { BannerCard } from './components/BannerCard';
import { ResultsModal } from './components/ResultsModal';
import { Coins, History, RotateCcw, Settings, Sparkles, ShoppingBag, X, Star } from 'lucide-react';

const INITIAL_GEMS = 16000; 
const PULL_COST = 160;

export default function App() {
  const [banner, setBanner] = useState<Banner>(DEFAULT_BANNER);
  const [userState, setUserState] = useState<UserState>({
    gems: INITIAL_GEMS,
    inventory: {},
    history: []
  });
  const [pityState, setPityState] = useState<PityState>({
    pityCounter5: 0,
    pityCounter4: 0,
    guaranteedRateUp: false,
    totalPulls: 0
  });//星级
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [pullResults, setPullResults] = useState<(Character & { isNew: boolean })[] | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [showInventory, setShowInventory] = useState(false);

  //主题生成
  const handleGenerateBanner = async () => {
    const prompt = window.prompt("Enter a theme for the new banner (e.g., 'Cyberpunk Samurais', 'Candy Kingdom'):");
    if (!prompt) return;

    setIsGenerating(true);
    const newBanner = await generateBanner(prompt);
    setBanner(newBanner);
    setIsGenerating(false);
  };

  const handlePull = (count: number) => {
    const cost = count * PULL_COST;
    if (userState.gems < cost) {
      alert("Not enough Stellar Gems!");
      return;
    }

    // 抽卡Logic
    const { results, nextPity } = count === 1 
      ? (() => {
          const res = performSinglePull(banner, pityState);
          return { results: [res.result], nextPity: res.nextPity };
        })()
      : performMultiPull(banner, pityState, count);//概率

    // 保底计算
    const tempInventory = { ...userState.inventory };
    const enrichedResults = results.map(char => {
        const isNew = !tempInventory[char.name];
        if (isNew) {
            tempInventory[char.name] = 1;
        } else {
            tempInventory[char.name] = (tempInventory[char.name] || 0) + 1;
        }
        return { ...char, isNew };
    });

    // Update Pity State
    setPityState(nextPity);
    
    // Update User State (Gems, Inventory, History)
    setUserState(prev => {
        const newInv = { ...prev.inventory };
        const newHistory = [...prev.history];
        
        enrichedResults.forEach(char => {
            newInv[char.name] = (newInv[char.name] || 0) + 1;          
            // History记录表格
            newHistory.unshift({
                id: crypto.randomUUID(),
                character: char,
                pityStateAtPull: { ...pityState }, 
                timestamp: Date.now(),
                isNew: char.isNew
            });
        });

        return {
            gems: prev.gems - cost,
            inventory: newInv,
            history: newHistory.slice(0, 100) // 保存100个数据
        };
    });

    // Show Animation with enriched results
    setPullResults(enrichedResults);
  };

  const resetPity = () => {
    if(confirm("Are you sure? This resets your pity counter to 0.")) {
        setPityState({
            pityCounter5: 0,
            pityCounter4: 0,
            guaranteedRateUp: false,
            totalPulls: 0
        });
    }
  };

  const resetGems = () => {
      setUserState(prev => ({ ...prev, gems: INITIAL_GEMS }));
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col overflow-hidden relative">
      
      {/* -- Header -- */}
      <header className="w-full p-4 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 flex justify-between items-center z-40">
        <div className="flex items-center gap-2">
           <div className="w-8 h-8 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center font-bold text-white">
             G
           </div>
           <span className="font-display font-bold text-xl hidden md:block">GachaSim</span>
        </div>

        <div className="flex items-center gap-6">
             {/* Pity Display (Debug/Info) */}
             <div className="hidden md:flex items-center gap-4 text-xs font-mono text-slate-400 bg-slate-900 px-3 py-1 rounded-full border border-slate-700">
                <span>Pity 5*: <span className={`${pityState.pityCounter5 > 70 ? 'text-red-400' : 'text-white'}`}>{pityState.pityCounter5}/90</span></span>
                <span className="w-px h-3 bg-slate-700"></span>
                <span>Pity 4*: {pityState.pityCounter4}/10</span>
                <span className="w-px h-3 bg-slate-700"></span>
                <span>Guarantee: <span className={pityState.guaranteedRateUp ? 'text-green-400' : 'text-slate-500'}>{pityState.guaranteedRateUp ? 'YES' : '50/50'}</span></span>
             </div>

            <button 
                onClick={() => setShowInventory(!showInventory)}
                className="flex items-center gap-2 hover:text-white transition-colors"
            >
                <ShoppingBag className="w-5 h-5" />
                <span className="hidden md:block">Inventory</span>
            </button>

            <div className="flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-full border border-slate-700">
                <Coins className="w-4 h-4 text-yellow-400" />
                <span className="font-bold text-yellow-100">{userState.gems}</span>
                <button onClick={resetGems} className="ml-2 text-xs text-blue-400 hover:underline">+</button>
            </div>

            <button onClick={() => setShowHistory(!showHistory)} className="p-2 hover:bg-slate-800 rounded-full" title="Wish History">
                <History className="w-5 h-5 text-slate-400" />
            </button>
        </div>
      </header>

      {/* -- Main Content -- */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 relative">
        
        <BannerCard 
            banner={banner} 
            onGenerateNew={handleGenerateBanner} 
            isGenerating={isGenerating} 
        />

        {/* -- Controls -- */}
        <div className="mt-8 flex gap-6 w-full max-w-4xl justify-center md:justify-end px-8">
            <button 
                onClick={() => handlePull(1)}
                className="group relative flex flex-col items-center justify-center w-32 h-16 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg active:scale-95 transition-all"
            >
                <span className="text-sm font-bold text-slate-200">Wish x1</span>
                <div className="flex items-center gap-1 text-xs text-slate-400 mt-1">
                    <Coins className="w-3 h-3 text-yellow-500" /> {PULL_COST}
                </div>
            </button>

            <button 
                onClick={() => handlePull(10)}
                className="group relative flex flex-col items-center justify-center w-48 h-16 bg-gradient-to-r from-yellow-600 to-orange-600 hover:brightness-110 border border-yellow-400/30 rounded-lg shadow-[0_0_15px_rgba(234,179,8,0.3)] active:scale-95 transition-all"
            >
                <span className="text-lg font-bold text-white">Wish x10</span>
                <div className="flex items-center gap-1 text-xs text-yellow-100 mt-1 font-medium">
                    <Coins className="w-3 h-3" /> {PULL_COST * 10}
                </div>
                <span className="absolute -top-3 right-2 text-[10px] bg-red-500 text-white px-1.5 py-0.5 rounded font-bold shadow-sm">
                    SR Guaranteed
                </span>
            </button>
        </div>

        {/* -- Settings/Reset -- */}
        <div className="absolute bottom-4 left-4">
            <button 
                onClick={resetPity}
                className="text-xs text-slate-600 hover:text-red-400 flex items-center gap-1 transition-colors"
            >
                <RotateCcw className="w-3 h-3" /> Reset Pity Debug
            </button>
        </div>
      </main>

      {/* -- Modals -- */}
      
      {/* Pull Results */}
      {pullResults && (
        <ResultsModal 
            results={pullResults} 
            onClose={() => setPullResults(null)} 
        />
      )}

      {/* History Modal */}
      {showHistory && (
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => setShowHistory(false)}
        >
             <div 
                className="bg-slate-900 w-full max-w-4xl rounded-xl border border-slate-700 p-6 shadow-2xl max-h-[80vh] flex flex-col"
                onClick={(e) => e.stopPropagation()}
             >
                 <div className="flex justify-between items-center mb-6 border-b border-slate-800 pb-4">
                     <h2 className="text-2xl font-display font-bold flex items-center gap-2 text-white">
                        <History className="w-6 h-6 text-slate-400" /> 
                        Wish History
                     </h2>
                     <button onClick={() => setShowHistory(false)} className="p-1 hover:bg-white/10 rounded-full transition-colors">
                        <X className="w-6 h-6 text-slate-400 hover:text-white" />
                     </button>
                 </div>
                 
                 <div className="overflow-y-auto custom-scrollbar flex-1">
                     <table className="w-full text-left text-sm text-slate-400 border-collapse">
                        <thead className="text-xs uppercase bg-slate-950 text-slate-500 sticky top-0 z-10">
                            <tr>
                                <th className="px-4 py-3 font-semibold">Time</th>
                                <th className="px-4 py-3 font-semibold">Character</th>
                                <th className="px-4 py-3 font-semibold">Rarity</th>
                                <th className="px-4 py-3 font-semibold text-right">Pity Count</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                            {userState.history.map((pull) => (
                                <tr key={pull.id} className="hover:bg-slate-800/50 transition-colors">
                                    <td className="px-4 py-3 whitespace-nowrap text-slate-500 font-mono text-xs">
                                        {new Date(pull.timestamp).toLocaleString()}
                                    </td>
                                    <td className="px-4 py-3 font-medium text-slate-200">
                                        <div className="flex items-center gap-2">
                                            {pull.character.name}
                                            {pull.isNew && <span className="bg-red-500/20 text-red-400 border border-red-500/30 text-[10px] px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">New</span>}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className={`flex items-center gap-1 font-bold ${
                                            pull.character.rarity === 5 ? 'text-yellow-400' : 
                                            pull.character.rarity === 4 ? 'text-purple-400' : 'text-blue-400'
                                        }`}>
                                            {pull.character.rarity} <Star className="w-3 h-3 fill-current" />
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-right font-mono">
                                        {pull.character.rarity === 5 ? (
                                            <span className="text-yellow-500 font-bold">{pull.pityStateAtPull.pityCounter5 + 1}</span>
                                        ) : (
                                            <span className="text-slate-500">{pull.pityStateAtPull.pityCounter5 + 1}</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                     </table>
                     {userState.history.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-12 text-slate-600">
                            <p>No history recorded yet.</p>
                        </div>
                     )}
                 </div>
             </div>
        </div>
      )}

      {/* Inventory Modal */}
      {showInventory && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm" onClick={() => setShowInventory(false)}>
             <div 
                className="bg-slate-900 w-full max-w-2xl rounded-xl border border-slate-700 p-6 shadow-2xl max-h-[80vh] flex flex-col"
                onClick={(e) => e.stopPropagation()}
             >
                 <div className="flex justify-between items-center mb-4">
                     <h2 className="text-2xl font-display font-bold">Inventory</h2>
                     <button onClick={() => setShowInventory(false)}><X className="w-6 h-6" /></button>
                 </div>
                 <div className="overflow-y-auto grid grid-cols-2 md:grid-cols-4 gap-4 p-2 custom-scrollbar">
                     {Object.entries(userState.inventory).map(([name, count]) => (
                         <div key={name} className="bg-slate-800 p-4 rounded border border-slate-700 flex flex-col items-center text-center relative">
                             <div className="font-bold text-slate-200 text-sm mb-1">{name}</div>
                             <div className="text-xs text-slate-500">x{count}</div>
                         </div>
                     ))}
                     {Object.keys(userState.inventory).length === 0 && <div className="col-span-full text-center text-slate-500 py-10">Inventory is empty.</div>}
                 </div>
             </div>
         </div>
      )}

    </div>
  );
}
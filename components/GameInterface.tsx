
import React, { useState, useEffect, useRef } from 'react';
import { StudyMaterials, CinematicTurn } from '../types';
import { getNextCinematicTurn } from '../services/geminiService';

interface GameInterfaceProps {
  materials: StudyMaterials;
  onExit: () => void;
}

type CombatEffect = 'none' | 'fireball' | 'arrow' | 'zap' | 'boss_toxic';

export const GameInterface: React.FC<GameInterfaceProps> = ({ materials, onExit }) => {
  const [playerHP, setPlayerHP] = useState(100);
  const [bossHP, setBossHP] = useState(100);
  const [currentTurn, setCurrentTurn] = useState<CinematicTurn | null>(null);
  const [loading, setLoading] = useState(false);
  const [round, setRound] = useState(1);
  const [history, setHistory] = useState<{ question: string; answer: string; correct: boolean }[]>([]);
  const [phase, setPhase] = useState<'intro' | 'challenge' | 'spell_selection' | 'result' | 'gameover'>('intro');
  const [lastResult, setLastResult] = useState<{ correct: boolean; feedback: any } | null>(null);

  // Combat Animation States
  const [activeEffect, setActiveEffect] = useState<CombatEffect>('none');
  const [isShaking, setIsShaking] = useState(false);
  const [showDamageFlash, setShowDamageFlash] = useState(false);
  const [damageNumber, setDamageNumber] = useState<{ value: number; type: 'boss' | 'player' } | null>(null);
  const [barFlash, setBarFlash] = useState<'player' | 'boss' | null>(null);

  const fetchTurn = async () => {
    setLoading(true);
    try {
      const nextTurn = await getNextCinematicTurn(materials, round, history);
      setCurrentTurn(nextTurn);
      setPhase('intro');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTurn();
  }, [round]);

  const triggerCombatAnimation = async (type: CombatEffect, isPlayerAttack: boolean, damageValue: number) => {
    setActiveEffect(type);
    
    // Animation timing logic
    if (isPlayerAttack) {
      // Step 2: Spell Cast Animation
      await new Promise(resolve => setTimeout(resolve, 600)); 
      // Step 3: Health Bar Reaction
      setBarFlash('boss');
      setDamageNumber({ value: damageValue, type: 'boss' });
      setBossHP(prev => Math.max(0, prev - damageValue));
      await new Promise(resolve => setTimeout(resolve, 600));
    } else {
      // Boss attack animation
      await new Promise(resolve => setTimeout(resolve, 400));
      setIsShaking(true);
      setShowDamageFlash(true);
      setBarFlash('player');
      setDamageNumber({ value: damageValue, type: 'player' });
      setPlayerHP(prev => Math.max(0, prev - damageValue));
      await new Promise(resolve => setTimeout(resolve, 500));
      setIsShaking(false);
      setShowDamageFlash(false);
    }

    setActiveEffect('none');
    setBarFlash(null);
    setTimeout(() => setDamageNumber(null), 1000);
  };

  const handleAnswer = (answer: string) => {
    if (!currentTurn) return;
    
    const isCorrect = answer.toLowerCase().trim() === currentTurn.correct_answer.toLowerCase().trim();
    const result = isCorrect ? currentTurn.on_correct : currentTurn.on_wrong;
    
    setLastResult({ correct: isCorrect, feedback: result });
    setHistory(prev => [...prev, { question: currentTurn.question, answer, correct: isCorrect }]);
    
    if (isCorrect) {
      // Step 1 — SELECT SPELL
      setPhase('spell_selection');
    } else {
      // Wrong answer - Boss attacks instantly
      const damage = (result as any).damage_to_player || 15;
      triggerCombatAnimation('boss_toxic', false, damage).then(() => {
        setPhase('result');
      });
    }
  };

  const selectSpellAndAttack = (spellType: CombatEffect) => {
    if (!currentTurn || !lastResult) return;
    const damage = (lastResult.feedback as any).damage_to_boss || 20;
    triggerCombatAnimation(spellType, true, damage).then(() => {
      setPhase('result');
    });
  };

  const nextRound = () => {
    if (playerHP <= 0 || bossHP <= 0) {
      setPhase('gameover');
    } else {
      setRound(prev => prev + 1);
    }
  };

  if (phase === 'gameover') {
    const playerWon = bossHP <= 0;
    return (
      <div className="flex flex-col items-center justify-center min-h-[600px] text-center p-12 bg-black rounded-[60px] border-8 border-indigo-900 shadow-[0_0_100px_rgba(79,70,229,0.5)] animate-in fade-in">
        <h2 className="text-8xl font-black mb-8 tracking-tighter uppercase italic">
          {playerWon ? <span className="text-cyan-400">Archived.</span> : <span className="text-red-600">Terminated.</span>}
        </h2>
        <p className="text-2xl text-slate-500 mb-12 max-w-2xl font-medium tracking-tight">
          {playerWon 
            ? "The curriculum boss has been completely deconstructed. Your neural integration is at 100%." 
            : "The knowledge weight was too high. Your cognitive filters have collapsed."}
        </p>
        <button 
          onClick={onExit}
          className="px-16 py-6 bg-indigo-600 text-white rounded-3xl font-black uppercase tracking-[0.5em] hover:bg-indigo-500 hover:scale-110 active:scale-95 transition-all shadow-[0_0_40px_rgba(79,70,229,0.8)]"
        >
          Return to Terminal
        </button>
      </div>
    );
  }

  return (
    <div className={`relative min-h-[800px] bg-[#020202] rounded-[60px] border-2 border-white/5 overflow-hidden shadow-2xl flex flex-col font-['Space_Grotesk'] transition-transform ${isShaking ? 'animate-camera-shake' : ''}`}>
      
      {/* Damage Flash Overlay */}
      {showDamageFlash && <div className="absolute inset-0 z-[100] bg-red-600/30 pointer-events-none animate-flash-red"></div>}

      {/* Combat Visuals Layer */}
      <div className="absolute inset-0 pointer-events-none z-50">
        {activeEffect === 'fireball' && (
          <div className="absolute w-24 h-24 bg-orange-500 rounded-full blur-xl animate-fireball">
            <div className="absolute inset-0 bg-yellow-400 rounded-full scale-75 animate-pulse"></div>
            <div className="absolute -left-10 top-2 w-20 h-8 bg-orange-600/50 blur-lg rounded-full"></div>
          </div>
        )}
        {activeEffect === 'arrow' && (
          <div className="absolute w-32 h-2 bg-red-500 shadow-[0_0_15px_red] animate-arrow"></div>
        )}
        {activeEffect === 'zap' && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-full h-2 bg-cyan-400 shadow-[0_0_20px_cyan] rotate-[-15deg] animate-zap"></div>
            <div className="w-full h-2 bg-white shadow-[0_0_10px_white] rotate-[-10deg] animate-zap opacity-50"></div>
          </div>
        )}
        {activeEffect === 'boss_toxic' && (
          <div className="absolute top-1/2 left-0 w-full h-40 bg-green-500/20 blur-3xl animate-boss-toxic"></div>
        )}

        {/* Floating Damage Numbers */}
        {damageNumber && (
          <div className={`absolute font-black text-5xl italic animate-float-damage ${damageNumber.type === 'boss' ? 'top-[5%] right-[10%] text-cyan-400' : 'top-[5%] left-[10%] text-red-500'}`}>
            -{damageNumber.value}
            {damageNumber.type === 'boss' && <span className="block text-xl">CRITICAL!</span>}
          </div>
        )}
      </div>

      {/* Cinematic Overlays */}
      <div className="absolute inset-0 pointer-events-none">
         <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-b from-black to-transparent opacity-90"></div>
         <div className="absolute bottom-0 left-0 w-full h-40 bg-gradient-to-t from-black to-transparent opacity-90"></div>
         <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,transparent_0%,rgba(0,0,0,0.6)_100%)]"></div>
         {/* Grid Background */}
         <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(#4f46e5 1px, transparent 1px), linear-gradient(90deg, #4f46e5 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
      </div>

      {/* HUD Header */}
      <div className="relative z-20 p-8 flex justify-between items-center bg-black/60 backdrop-blur-xl border-b border-white/5">
        <div className="flex flex-col gap-2 w-1/3">
          <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-indigo-400">
            <span>Neural_Core</span>
            <span>{playerHP}% Integrity</span>
          </div>
          <div className={`h-3 bg-slate-900/50 rounded-full border border-white/5 overflow-hidden p-0.5 transition-colors ${barFlash === 'player' ? 'bg-red-500/50' : ''}`}>
            <div className="h-full bg-indigo-500 shadow-[0_0_20px_rgba(99,102,241,1)] transition-all duration-1000 rounded-full" style={{ width: `${playerHP}%` }}></div>
          </div>
        </div>

        <div className="text-center px-6">
          <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.5em] mb-1">Combat Simulation</div>
          <div className="text-3xl font-black text-white italic tracking-tighter scale-y-110">ROUND {round}</div>
        </div>

        <div className="flex flex-col gap-2 w-1/3 text-right">
          <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-red-500">
            <span>{bossHP}% Stability</span>
            <span>Entity_OS</span>
          </div>
          <div className={`h-3 bg-slate-900/50 rounded-full border border-white/5 overflow-hidden p-0.5 transition-colors ${barFlash === 'boss' ? 'bg-cyan-500/50' : ''}`}>
            <div className="h-full bg-red-600 shadow-[0_0_20px_rgba(220,38,38,1)] transition-all duration-1000 rounded-full" style={{ width: `${bossHP}%` }}></div>
          </div>
        </div>
      </div>

      {/* Main Cinematic Content */}
      <div className="flex-1 relative z-10 flex flex-col items-center justify-center p-12">
        {loading ? (
          <div className="flex flex-col items-center gap-8 animate-pulse">
            <div className="relative w-24 h-24">
              <div className="absolute inset-0 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
              <div className="absolute inset-4 border-4 border-cyan-500 border-b-transparent rounded-full animate-spin [animation-duration:1.5s]"></div>
            </div>
            <span className="text-xs font-black uppercase tracking-[0.8em] text-indigo-400">Synthesizing Encounter...</span>
          </div>
        ) : currentTurn && (
          <>
            {phase === 'intro' && (
              <div className="max-w-4xl w-full space-y-12 animate-in slide-in-from-bottom-20 duration-1000 ease-out">
                <div className="space-y-6">
                  <p className="text-indigo-500 text-[10px] font-black uppercase tracking-[0.5em] text-center mb-4">Transmission Incoming</p>
                  <div className="bg-white/[0.02] p-12 rounded-[50px] border-2 border-white/5 backdrop-blur-xl relative group shadow-2xl">
                    <div className="absolute -top-6 -left-6 w-20 h-20 border-t-2 border-l-2 border-indigo-500/50"></div>
                    <div className="absolute -bottom-6 -right-6 w-20 h-20 border-b-2 border-r-2 border-indigo-500/50"></div>
                    <p className="text-3xl md:text-4xl text-white leading-[1.1] font-black italic tracking-tighter text-center">
                      {currentTurn.cinematic_scene}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-center gap-10">
                   <div className="bg-red-950/20 border-y border-red-500/20 w-full py-8">
                     <p className="text-red-500 text-[10px] font-black uppercase tracking-[0.5em] mb-4 text-center">Boss_Intercept</p>
                     <p className="text-2xl md:text-3xl font-black text-white uppercase tracking-tighter text-center italic drop-shadow-[0_0_10px_rgba(239,68,68,0.3)]">
                       "{currentTurn.boss_dialogue}"
                     </p>
                   </div>
                   <button 
                    onClick={() => setPhase('challenge')}
                    className="group flex flex-col items-center gap-4 transition-all"
                   >
                     <div className="w-20 h-20 rounded-full border-2 border-indigo-500 flex items-center justify-center group-hover:bg-indigo-600 group-hover:scale-125 transition-all shadow-lg group-hover:shadow-indigo-500/50">
                        <i className="fas fa-bolt text-indigo-500 group-hover:text-white text-2xl"></i>
                     </div>
                     <span className="text-[10px] font-black uppercase tracking-[0.6em] text-indigo-500 group-hover:text-white transition-all">Engage Unit</span>
                   </button>
                </div>
              </div>
            )}

            {phase === 'challenge' && (
              <div className="max-w-5xl w-full space-y-12 animate-in slide-in-from-right-20 duration-700 ease-out">
                <div className="text-center space-y-8">
                   <div className="inline-flex items-center gap-4 px-6 py-2 rounded-full bg-indigo-600/10 border border-indigo-500/30">
                      <span className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></span>
                      <span className="text-[10px] font-black uppercase tracking-[0.5em] text-indigo-400">Critical Logic Check</span>
                   </div>
                   
                   {/* THE QUESTION BOX */}
                   <div className="relative p-10 bg-black/40 border-2 border-indigo-500/20 rounded-[40px] shadow-[0_0_60px_-15px_rgba(79,70,229,0.3)] overflow-hidden">
                      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-50"></div>
                      <h3 className="text-4xl md:text-6xl font-black text-white uppercase tracking-tighter leading-[0.9] text-center">
                        {currentTurn.question}
                      </h3>
                      <div className="absolute bottom-0 right-10 text-[60px] font-black text-indigo-500/5 -z-10 select-none">QUIZ_OS</div>
                   </div>
                </div>

                {currentTurn.options ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {currentTurn.options.map((opt, i) => (
                      <button
                        key={i}
                        onClick={() => handleAnswer(opt)}
                        className="relative p-8 bg-[#0a0a0a] border-2 border-white/5 rounded-[32px] text-left hover:bg-indigo-600 hover:border-indigo-400 hover:scale-[1.02] active:scale-95 transition-all group overflow-hidden"
                      >
                        <div className="absolute -right-4 -bottom-4 text-4xl font-black text-white/5 group-hover:text-white/10 transition-all">0{i+1}</div>
                        <span className="text-[10px] font-black text-indigo-500 group-hover:text-white uppercase tracking-widest block mb-3 border-b border-indigo-500/10 pb-2">DATA_LINK_0{i+1}</span>
                        <p className="text-xl font-bold text-white uppercase tracking-tight group-hover:translate-x-2 transition-all">{opt}</p>
                      </button>
                    ))}
                  </div>
                ) : (
                  /* Fallback just in case, though prompt forces MCQ */
                  <div className="flex flex-col items-center gap-6">
                    <input 
                      type="text" 
                      autoFocus
                      className="w-full bg-white/5 border-4 border-indigo-500/20 p-10 rounded-[40px] text-3xl font-black text-white outline-none focus:border-indigo-500 uppercase tracking-tight text-center shadow-2xl"
                      placeholder="Input Decryption..."
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAnswer((e.target as HTMLInputElement).value);
                      }}
                    />
                  </div>
                )}
              </div>
            )}

            {phase === 'spell_selection' && (
              <div className="max-w-4xl w-full space-y-12 animate-in zoom-in-95 duration-500 text-center">
                <h3 className="text-5xl font-black text-white uppercase italic tracking-tighter mb-10">Select Your Counter-Strike</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <button onClick={() => selectSpellAndAttack('fireball')} className="p-10 bg-orange-600/20 border-2 border-orange-500 rounded-[40px] group hover:bg-orange-600 hover:scale-105 transition-all">
                    <i className="fas fa-fire text-5xl mb-4 text-orange-400 group-hover:text-white"></i>
                    <p className="text-xl font-black uppercase text-white">Fireball</p>
                  </button>
                  <button onClick={() => selectSpellAndAttack('arrow')} className="p-10 bg-red-600/20 border-2 border-red-500 rounded-[40px] group hover:bg-red-600 hover:scale-105 transition-all">
                    <i className="fas fa-location-arrow text-5xl mb-4 text-red-400 group-hover:text-white"></i>
                    <p className="text-xl font-black uppercase text-white">Crimson Arrow</p>
                  </button>
                  <button onClick={() => selectSpellAndAttack('zap')} className="p-10 bg-cyan-600/20 border-2 border-cyan-500 rounded-[40px] group hover:bg-cyan-600 hover:scale-105 transition-all">
                    <i className="fas fa-bolt text-5xl mb-4 text-cyan-400 group-hover:text-white"></i>
                    <p className="text-xl font-black uppercase text-white">Neural Strike</p>
                  </button>
                </div>
              </div>
            )}

            {phase === 'result' && lastResult && (
              <div className="max-w-4xl w-full space-y-12 animate-in zoom-in-90 duration-500">
                <div className={`p-16 rounded-[60px] border-4 backdrop-blur-3xl relative overflow-hidden ${lastResult.correct ? 'bg-cyan-500/5 border-cyan-500 shadow-[0_0_80px_rgba(6,182,212,0.4)]' : 'bg-red-500/5 border-red-500 shadow-[0_0_80px_rgba(239,68,68,0.4)]'}`}>
                   <div className="flex justify-between items-start mb-12">
                      <h4 className="text-7xl font-black uppercase tracking-tighter italic leading-none">
                        {lastResult.correct ? 'SYNCED.' : 'VOIDED.'}
                      </h4>
                      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center border-2 ${lastResult.correct ? 'border-cyan-500 bg-cyan-500/20' : 'border-red-500 bg-red-500/20'}`}>
                         <i className={`fas ${lastResult.correct ? 'fa-check-circle' : 'fa-times-circle'} text-3xl`}></i>
                      </div>
                   </div>
                   
                   <p className="text-3xl text-white font-black mb-10 leading-tight uppercase tracking-tighter">
                     "{lastResult.feedback.scene}"
                   </p>
                   
                   <div className="bg-black/40 p-10 rounded-3xl border border-white/5 mb-10 relative">
                      <div className="absolute top-0 left-10 w-20 h-1 bg-indigo-500"></div>
                      <p className="text-[10px] font-black uppercase tracking-[0.4em] mb-4 opacity-50">Boss Feedback Log</p>
                      <p className="text-2xl font-black uppercase text-white tracking-tighter italic">"{lastResult.feedback.boss_reaction}"</p>
                   </div>
                   
                   {lastResult.correct ? (
                     <div className="flex items-center gap-4 text-cyan-400">
                        <i className="fas fa-chart-line"></i>
                        <p className="font-black text-sm uppercase tracking-[0.5em]">{lastResult.feedback.reward_message}</p>
                     </div>
                   ) : (
                     <div className="bg-red-500/10 p-6 rounded-2xl border border-red-500/20 flex gap-4">
                        <i className="fas fa-info-circle text-red-400 mt-1"></i>
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-red-500 mb-1">Decryption Hint</p>
                          <p className="text-sm font-bold text-red-400 uppercase tracking-tight">{lastResult.feedback.hint}</p>
                        </div>
                     </div>
                   )}
                </div>

                <div className="text-center">
                   <button 
                    onClick={nextRound}
                    className="group relative px-20 py-6 bg-white text-black rounded-3xl font-black uppercase tracking-[0.6em] hover:scale-110 active:scale-95 transition-all shadow-[0_20px_40px_-10px_rgba(255,255,255,0.3)] overflow-hidden"
                   >
                     <span className="relative z-10">Next Sequence</span>
                     <div className="absolute inset-0 bg-indigo-600 translate-y-full group-hover:translate-y-0 transition-transform duration-300 -z-0"></div>
                   </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Cinematic Footer Bar */}
      <div className="relative z-20 h-20 bg-black flex items-center justify-between px-12 border-t border-white/5">
        <div className="flex items-center gap-6">
           <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></span>
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">REC::STREAMS</span>
           </div>
           <div className="h-4 w-px bg-white/10"></div>
           <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-600">Buffer: STABLE</span>
        </div>
        
        <div className="flex items-center gap-10">
           <div className="text-right">
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 block">Level</span>
              <span className="text-xs font-black text-white uppercase tracking-widest">{currentTurn?.difficulty_level || 'ANALYZING'}/10</span>
           </div>
           <button 
            onClick={onExit} 
            className="px-6 py-2 rounded-xl border border-red-900/50 text-[10px] font-black uppercase tracking-[0.3em] text-red-900 hover:text-red-500 hover:border-red-500 transition-all"
           >
             Abort Link
           </button>
        </div>
      </div>
    </div>
  );
};

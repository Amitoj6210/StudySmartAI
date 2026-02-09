
import React, { useState } from 'react';
import { PlayerProfile } from '../types';

interface ProfileHUDProps {
  profile: PlayerProfile;
  onUpdate: (updates: Partial<PlayerProfile>) => void;
}

export const ProfileHUD: React.FC<ProfileHUDProps> = ({ profile, onUpdate }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const avatarIcons: Record<string, string> = {
    robot: 'fa-robot',
    warrior: 'fa-shield-halved',
    hacker: 'fa-user-secret',
    scholar: 'fa-book-open-reader'
  };

  const xpPercent = (profile.xp % 1000) / 10;

  return (
    <div className="fixed top-28 right-8 z-[100] font-['Space_Grotesk']">
      {/* Minimized HUD */}
      <button 
        onClick={() => setIsExpanded(!isExpanded)}
        className={`flex items-center gap-4 bg-black/40 backdrop-blur-xl border border-white/10 p-3 rounded-full transition-all duration-500 hover:border-indigo-500/50 shadow-2xl group ${isExpanded ? 'opacity-0 scale-90' : 'opacity-100 scale-100'}`}
      >
        <div className="w-12 h-12 rounded-full bg-indigo-600 flex items-center justify-center text-white shadow-[0_0_20px_rgba(79,70,229,0.5)] group-hover:scale-110 transition-transform">
          <i className={`fas ${avatarIcons[profile.avatarId] || 'fa-user'}`}></i>
        </div>
        <div className="pr-4">
          <div className="text-[10px] font-black text-white uppercase tracking-tighter leading-none">{profile.codename}</div>
          <div className="text-[8px] font-black text-indigo-400 uppercase tracking-widest mt-1">LVL_{profile.level} {profile.rank}</div>
        </div>
      </button>

      {/* Expanded Interface */}
      <div className={`absolute top-0 right-0 w-80 bg-slate-950 border-2 border-indigo-500/30 rounded-[40px] p-8 shadow-[0_0_80px_rgba(0,0,0,0.8)] transition-all duration-500 origin-top-right ${isExpanded ? 'scale-100 opacity-100' : 'scale-0 opacity-0 pointer-events-none'}`}>
        <button onClick={() => setIsExpanded(false)} className="absolute top-6 right-6 text-slate-500 hover:text-white transition-colors">
          <i className="fas fa-times"></i>
        </button>

        <div className="flex flex-col items-center text-center mb-8">
           <div className="relative mb-6">
              <div className="w-24 h-24 rounded-[30px] bg-indigo-600/20 border-2 border-indigo-500 flex items-center justify-center text-4xl text-indigo-400 shadow-[0_0_30px_rgba(79,70,229,0.3)]">
                <i className={`fas ${avatarIcons[profile.avatarId] || 'fa-user'}`}></i>
              </div>
              <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-indigo-500 text-white flex items-center justify-center border-4 border-slate-950 text-[10px] font-black">
                {profile.level}
              </div>
           </div>
           
           <h3 className="text-xl font-black text-white uppercase tracking-tighter italic mb-1">{profile.codename}</h3>
           <span className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.4em]">{profile.rank}</span>
        </div>

        <div className="space-y-6">
           <div className="space-y-2">
              <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-500">
                 <span>Neural Progress</span>
                 <span>{profile.xp % 1000}/1000 XP</span>
              </div>
              <div className="h-2 bg-slate-900 rounded-full overflow-hidden border border-white/5 p-0.5">
                 <div className="h-full bg-indigo-500 shadow-[0_0_15px_rgba(79,70,229,0.8)] transition-all duration-1000 rounded-full" style={{ width: `${xpPercent}%` }}></div>
              </div>
           </div>

           <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/5 border border-white/5 p-4 rounded-2xl text-center">
                 <div className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Rank</div>
                 <div className="text-xs font-black text-white">{profile.level}</div>
              </div>
              <div className="bg-white/5 border border-white/5 p-4 rounded-2xl text-center">
                 <div className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Trophies</div>
                 <div className="text-xs font-black text-white">0</div>
              </div>
           </div>

           <button 
             onClick={() => setIsExpanded(false)}
             className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[10px] font-black text-white uppercase tracking-widest transition-all"
           >
             Modify Profile Profile
           </button>
        </div>
        
        <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-center gap-4">
           <i className="fas fa-shield-halved text-indigo-500 text-[10px]"></i>
           <span className="text-[8px] font-black text-slate-600 uppercase tracking-[0.3em]">Encrypted_Neural_Pathway</span>
        </div>
      </div>
    </div>
  );
};

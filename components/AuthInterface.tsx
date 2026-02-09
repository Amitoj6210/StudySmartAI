
import React, { useState, useEffect } from 'react';
import { PlayerProfile } from '../types';
import { 
  auth, 
  googleProvider, 
  githubProvider, 
  appleProvider,
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup,
  db,
  doc,
  getDoc,
  setDoc
} from '../services/firebaseService';

interface AuthInterfaceProps {
  onSuccess: (profile: PlayerProfile) => void;
}

type AuthSubState = 'auth' | 'profile_creation' | 'success_cinematic';

export const AuthInterface: React.FC<AuthInterfaceProps> = ({ onSuccess }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [subState, setSubState] = useState<AuthSubState>('auth');
  const [showPassword, setShowPassword] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [isAnimatingError, setIsAnimatingError] = useState(false);
  const [errorCount, setErrorCount] = useState(0);
  const [isApple, setIsApple] = useState(false);
  const [botMessage, setBotMessage] = useState<string | null>(null);
  
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const [codename, setCodename] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(null);

  useEffect(() => {
    const platform = window.navigator.platform.toLowerCase();
    if (platform.includes('mac') || platform.includes('iphone') || platform.includes('ipad') || platform.includes('ipod')) {
      setIsApple(true);
    }
  }, []);

  const handleLoginSuccess = (profile: PlayerProfile) => {
    setSubState('success_cinematic');
    setBotMessage("Identity verified. Welcome back, Operative.");
    setTimeout(() => {
      onSuccess(profile);
    }, 4000);
  };

  const checkUserProfile = async (uid: string, email: string) => {
    const userRef = doc(db, "users", uid);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      handleLoginSuccess(userSnap.data() as PlayerProfile);
    } else {
      setSubState('profile_creation');
      setCodename(email.split('@')[0].toUpperCase());
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAnimatingError(false);
    
    try {
      if (mode === 'login') {
        const userCredential = await signInWithEmailAndPassword(auth, identifier, password);
        await checkUserProfile(userCredential.user.uid, userCredential.user.email || identifier);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, identifier, password);
        await checkUserProfile(userCredential.user.uid, userCredential.user.email || identifier);
      }
    } catch (error: any) {
      console.error(error);
      setIsAnimatingError(true);
      setErrorCount(prev => prev + 1);
      setBotMessage("INVALID NEURAL_ID OR ACCESS_KEY");
      setTimeout(() => setIsAnimatingError(false), 2000);
    }
  };

  const handleSocialSignIn = async (providerName: string) => {
    setBotMessage("Opening secure neural gateway…");
    let provider;
    if (providerName === 'google') provider = googleProvider;
    else if (providerName === 'github') provider = githubProvider;
    else if (providerName === 'apple') provider = appleProvider;
    else return;

    try {
      const userCredential = await signInWithPopup(auth, provider);
      await checkUserProfile(userCredential.user.uid, userCredential.user.email || 'OPERATIVE');
    } catch (error: any) {
      console.error(error);
      setBotMessage(`${providerName.toUpperCase()} AUTH FAILED — TRY AGAIN OR USE ACCESS_KEY`);
    }
  };

  const handleProfileComplete = async () => {
    if (!auth.currentUser) return;
    
    const finalProfile: PlayerProfile = {
      codename: codename || 'UNIDENTIFIED_RECRUIT',
      avatarId: selectedAvatar || 'robot',
      rank: 'Novice Recruit',
      xp: 500,
      level: 1,
      email: auth.currentUser.email || undefined,
      provider: auth.currentUser.providerData[0]?.providerId as any || 'email'
    };

    try {
      await setDoc(doc(db, "users", auth.currentUser.uid), finalProfile);
      handleLoginSuccess(finalProfile);
    } catch (error) {
      console.error("Failed to save profile:", error);
      setBotMessage("FAILED TO ARCHIVE PROFILE. RETRYING...");
    }
  };

  const avatars = [
    { id: 'robot', icon: 'fa-robot', label: 'THE AUTOMATON', color: 'text-blue-400' },
    { id: 'warrior', icon: 'fa-shield-halved', label: 'THE DEFENDER', color: 'text-red-400' },
    { id: 'hacker', icon: 'fa-user-secret', label: 'THE PHANTOM', color: 'text-green-400' },
    { id: 'scholar', icon: 'fa-book-open-reader', label: 'THE ARCHIVIST', color: 'text-purple-400' },
  ];

  if (subState === 'profile_creation') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#020202] p-8 overflow-hidden relative font-['Space_Grotesk']">
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(#4f46e5 1px, transparent 1px), linear-gradient(90deg, #4f46e5 1px, transparent 1px)', backgroundSize: '60px 60px' }}></div>
        <div className="max-w-4xl w-full relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="text-center mb-12">
            <span className="text-indigo-500 text-[10px] font-black uppercase tracking-[0.5em] mb-4 inline-block">Initial Protocol</span>
            <h2 className="text-5xl font-black text-white uppercase tracking-tighter italic scale-y-110">IDENTITY SELECTION</h2>
            <p className="mt-4 text-slate-500 font-medium tracking-tight">"This setup is required for first-time neural links."</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
            {avatars.map((avatar) => (
              <button key={avatar.id} onClick={() => setSelectedAvatar(avatar.id)} className={`relative p-8 rounded-[40px] border-2 transition-all duration-300 group overflow-hidden ${selectedAvatar === avatar.id ? 'bg-indigo-600/20 border-indigo-500 scale-105 shadow-[0_0_40_rgba(79,70,229,0.3)]' : 'bg-white/[0.02] border-white/5 hover:border-white/20'}`}>
                <div className={`text-4xl mb-4 transition-transform duration-500 ${selectedAvatar === avatar.id ? 'scale-125' : 'group-hover:scale-110'} ${avatar.color}`}>
                  <i className={`fas ${avatar.icon}`}></i>
                </div>
                <div className="text-[10px] font-black text-white uppercase tracking-widest">{avatar.label}</div>
              </button>
            ))}
          </div>
          <div className="max-w-md mx-auto space-y-8">
            <input type="text" value={codename} onChange={(e) => setCodename(e.target.value)} placeholder="E.G. GHOST_UNIT" className="w-full bg-white/[0.03] border-2 border-white/5 rounded-3xl py-5 px-8 text-white font-black text-xl outline-none focus:border-indigo-500 transition-all uppercase placeholder:text-slate-800 text-center" />
            <button disabled={!codename || !selectedAvatar} onClick={handleProfileComplete} className="w-full py-6 bg-white text-black rounded-[32px] font-black uppercase tracking-[0.6em] text-xs transition-all shadow-2xl hover:scale-105 active:scale-95 disabled:opacity-20">ESTABLISH_LINK</button>
          </div>
        </div>
      </div>
    );
  }

  if (subState === 'success_cinematic') {
    return (
      <div className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center animate-in fade-in duration-1000">
        <h2 className="text-6xl font-black text-white uppercase tracking-tighter italic scale-y-110 mb-6">"Identity Registered. Welcome, Commander."</h2>
        <div className="relative my-12 animate-in zoom-in-50 duration-1000 delay-500">
            <div className="w-48 h-48 border-4 border-indigo-500 rounded-[60px] flex items-center justify-center rotate-45 bg-indigo-600/10 shadow-[0_0_50px_rgba(79,70,229,0.4)]">
              <i className={`fas ${avatars.find(a => a.id === selectedAvatar)?.icon || 'fa-user-check'} text-6xl text-indigo-500 -rotate-45`}></i>
            </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#050505] p-8 overflow-hidden relative">
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(#4f46e5 1px, transparent 1px), linear-gradient(90deg, #4f46e5 1px, transparent 1px)', backgroundSize: '60px 60px' }}></div>
      <div className="relative z-10 w-full max-w-md transition-all duration-700">
        <div className="absolute inset-0 -top-24 pointer-events-none">
          <div className={`absolute left-0 transition-all duration-500 transform ${isAnimatingError ? 'translate-x-4 animate-shake' : ''} ${isPasswordFocused && !showPassword ? 'translate-x-12' : ''}`}>
             <div className={`w-16 h-16 bg-slate-900 border-2 rounded-2xl flex items-center justify-center shadow-lg ${isAnimatingError ? 'border-red-600' : 'border-indigo-500'}`}>
                <div className="w-8 h-4 bg-indigo-500/30 rounded-full flex items-center justify-around px-1">
                    <div className="w-2 h-2 rounded-full bg-indigo-400"></div>
                    <div className="w-2 h-2 rounded-full bg-indigo-400"></div>
                </div>
             </div>
             {botMessage && (
               <div className="absolute -top-12 left-0 text-[10px] font-black text-indigo-400 uppercase tracking-widest whitespace-nowrap bg-black/90 px-3 py-2 rounded-xl border border-indigo-500/30">
                 {botMessage}
               </div>
             )}
          </div>
        </div>

        <div className={`bg-slate-900/60 backdrop-blur-3xl p-10 rounded-[48px] border-2 shadow-2xl relative transition-all duration-300 ${isAnimatingError ? 'border-red-600/50' : 'border-white/5'}`}>
          <h1 className="text-3xl font-black text-white uppercase tracking-tighter mb-10 text-center">Access<span className="text-indigo-500">_Terminal</span></h1>
          <form onSubmit={handleAuth} className="space-y-6">
            <input type="email" required value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="Neural_ID / Email" className="w-full bg-black/40 border border-white/10 rounded-3xl py-4 px-6 text-white font-bold outline-none focus:border-indigo-500 transition-all" />
            <input type={showPassword ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)} onFocus={() => setIsPasswordFocused(true)} onBlur={() => setIsPasswordFocused(false)} placeholder="********" className="w-full bg-black/40 border border-white/10 rounded-3xl py-4 px-6 text-white font-bold outline-none focus:border-indigo-500 transition-all" />
            <button type="submit" className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-[32px] font-black uppercase tracking-[0.5em] text-xs transition-all shadow-xl shadow-indigo-600/30">INITIATE ACCESS</button>
          </form>
          <div className="mt-8 space-y-3">
            <button onClick={() => handleSocialSignIn('google')} className="w-full flex items-center justify-center gap-4 py-4 bg-white/5 border border-white/10 rounded-2xl hover:border-indigo-500 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white transition-all">
              <i className="fab fa-google text-indigo-500"></i> Continue with Google
            </button>
            <button onClick={() => handleSocialSignIn('github')} className="w-full flex items-center justify-center gap-4 py-4 bg-white/5 border border-white/10 rounded-2xl hover:border-indigo-500 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white transition-all">
              <i className="fab fa-github text-indigo-500"></i> Continue with GitHub
            </button>
          </div>
          <button onClick={() => setMode(prev => prev === 'login' ? 'signup' : 'login')} className="w-full text-center mt-6 text-[10px] font-black text-slate-600 uppercase tracking-widest hover:text-white transition-colors">
            {mode === 'login' ? 'No neural profile? Enroll here' : 'Already enlisted? Return to terminal'}
          </button>
        </div>
      </div>
    </div>
  );
};

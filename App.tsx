
import React, { useState, useRef } from 'react';
import { analyzeNotes, createChat, evaluateAnswers } from './services/geminiService';
import { StudyMaterials, AppState, EvaluationResult } from './types';
import { ChatInterface } from './components/ChatInterface';
import { GameInterface } from './components/GameInterface';
import { FlashcardComponent } from './components/FlashcardComponent';

const App: React.FC = () => {
  // Input State
  const [notes, setNotes] = useState('');
  const [researchTopic, setResearchTopic] = useState('');
  const [examLevel, setExamLevel] = useState('Competitive Exam');
  const [daysLeft, setDaysLeft] = useState('7');
  const [image, setImage] = useState<{ data: string; mimeType: string } | null>(null);
  
  // App Logic State
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [materials, setMaterials] = useState<StudyMaterials | null>(null);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'summary' | 'flashcards' | 'breakdown' | 'test' | 'plan'>('summary');
  const [chatInstance, setChatInstance] = useState<any>(null);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        setImage({ data: base64, mimeType: file.type });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim() && !image && !researchTopic.trim()) return;

    setState(AppState.PROCESSING);
    setError(null);
    try {
      // If user provided a research topic but no notes, we use that as the primary text
      const content = notes.trim() || researchTopic.trim() || undefined;
      const result = await analyzeNotes(content, image || undefined, examLevel, daysLeft);
      setMaterials(result);
      setChatInstance(createChat(result));
      setState(AppState.HUB);
      setActiveTab('summary');
    } catch (err) {
      console.error(err);
      setError('CRITICAL FAILURE: NEURAL LINK INTERRUPTED. CHECK API KEY.');
      setState(AppState.ERROR);
    }
  };

  const handleEvaluate = async () => {
    if (!materials) return;
    setState(AppState.EVALUATING);
    try {
      const result = await evaluateAnswers(materials, userAnswers);
      setEvaluation(result);
      setState(AppState.HUB);
    } catch (err) {
      setError('EVALUATION FAILED.');
      setState(AppState.HUB);
    }
  };

  const reset = () => {
    setState(AppState.IDLE);
    setNotes('');
    setResearchTopic('');
    setImage(null);
    setMaterials(null);
    setEvaluation(null);
    setUserAnswers({});
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-indigo-500 font-['Space_Grotesk']">
      
      {/* Header */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${state === AppState.HUB || state === AppState.GAME ? 'bg-black/80 backdrop-blur-xl border-b border-white/5 py-4' : 'bg-transparent py-8'}`}>
        <div className="max-w-[1600px] mx-auto px-8 flex justify-between items-center">
          <div className="flex items-center gap-4 cursor-pointer group" onClick={reset}>
            <div className="w-12 h-12 bg-indigo-600 rounded-full flex items-center justify-center shadow-[0_0_30px_-5px_rgba(79,70,229,0.8)] group-hover:scale-110 transition-all">
              <i className="fas fa-crosshairs text-white"></i>
            </div>
            <span className="text-2xl font-black tracking-tighter uppercase">EXAM<span className="text-indigo-500">COMMAND</span></span>
          </div>
          
          {(state === AppState.HUB || state === AppState.GAME) && (
            <div className="flex items-center gap-4">
               {state === AppState.HUB && (
                 <button onClick={() => setState(AppState.GAME)} className="px-6 py-2.5 rounded-full bg-red-600 hover:bg-red-500 text-white font-black text-[10px] uppercase tracking-widest shadow-lg flex items-center gap-2">
                   <i className="fas fa-skull"></i> Boss Battle
                 </button>
               )}
               <button onClick={reset} className="text-[10px] font-black text-slate-400 hover:text-white uppercase tracking-widest border border-white/10 px-5 py-2.5 rounded-full hover:bg-white/5 transition-all">
                New Mission
              </button>
            </div>
          )}
        </div>
      </header>

      {state === AppState.IDLE || state === AppState.PROCESSING || state === AppState.ERROR ? (
        <main className="relative pt-40 pb-20 px-8">
          <div className="max-w-4xl mx-auto relative z-10 text-center">
             <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-[10px] font-black uppercase tracking-[0.3em] mb-8 animate-in">
                <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping"></span>
                Gemini 3 Flash: Logic Active
              </div>
              <h1 className="text-6xl md:text-8xl font-black mb-8 tracking-tighter leading-[0.9] uppercase animate-in">
                DOMINATE THE <span className="text-indigo-500">CURRICULUM.</span>
              </h1>
              
              {error && (
                <div className="mb-8 p-6 bg-red-500/10 border border-red-500/50 rounded-3xl text-red-500 flex items-center gap-4 animate-shake">
                  <i className="fas fa-radiation"></i>
                  <p className="text-sm font-black uppercase tracking-widest">{error}</p>
                </div>
              )}

              <div className="bg-slate-900/40 backdrop-blur-3xl p-8 rounded-[48px] border border-white/10 shadow-2xl animate-in delay-150">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="text-left">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4 mb-2 block">Target Exam</label>
                    <input type="text" value={examLevel} onChange={(e) => setExamLevel(e.target.value)} className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-white outline-none focus:border-indigo-500 transition-all" />
                  </div>
                  <div className="text-left">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4 mb-2 block">Countdown (Days)</label>
                    <input type="number" value={daysLeft} onChange={(e) => setDaysLeft(e.target.value)} className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-white outline-none focus:border-indigo-500 transition-all" />
                  </div>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="text-left">
                    <label className="text-[10px] font-black text-indigo-400 uppercase tracking-widest ml-4 mb-2 block">Option A: Research Topic (Search)</label>
                    <input 
                      type="text" 
                      value={researchTopic} 
                      onChange={(e) => setResearchTopic(e.target.value)} 
                      placeholder="e.g. Quantum Physics, French Revolution..."
                      className="w-full bg-black/40 border border-indigo-500/20 rounded-2xl p-5 text-white outline-none focus:border-indigo-500 transition-all font-bold"
                    />
                  </div>
                  
                  <div className="text-left">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4 mb-2 block">Option B: Paste Course Content</label>
                    <textarea 
                      value={notes} 
                      onChange={(e) => setNotes(e.target.value)} 
                      placeholder="PASTE YOUR NOTES OR TEXTBOOK CHAPTER HERE..." 
                      className="w-full h-48 p-8 rounded-3xl bg-black/40 border border-white/5 text-white outline-none focus:border-indigo-500 transition-all resize-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                   <button onClick={() => fileInputRef.current?.click()} className="w-full md:w-auto flex items-center justify-center gap-3 px-8 py-5 rounded-2xl bg-white/5 text-slate-400 border border-white/5 hover:text-white transition-all font-black uppercase text-[10px] tracking-widest">
                     <i className="fas fa-camera text-indigo-500"></i> {image ? 'SCAN READY' : 'SCAN SYLLABUS'}
                   </button>
                   <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                   
                   <button 
                    onClick={handleSubmit} 
                    disabled={state === AppState.PROCESSING || (!notes.trim() && !image && !researchTopic.trim())} 
                    className="w-full md:flex-1 h-16 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-[0.4em] shadow-[0_0_40px_-5px_rgba(79,70,229,0.5)] hover:bg-indigo-500 active:scale-95 transition-all disabled:opacity-20"
                   >
                     {state === AppState.PROCESSING ? <i className="fas fa-cog fa-spin"></i> : <i className="fas fa-terminal mr-2"></i>}
                     {state === AppState.PROCESSING ? 'COMPILING DATA...' : 'GENERATE LEARNING HUB'}
                   </button>
                </div>
              </div>
          </div>
        </main>
      ) : state === AppState.GAME ? (
        <main className="pt-32 pb-20 px-8 max-w-[1400px] mx-auto animate-in">
          {materials && <GameInterface materials={materials} onExit={() => setState(AppState.HUB)} />}
        </main>
      ) : (
        <main className="pt-24 pb-20 px-8 max-w-[1800px] mx-auto flex flex-col lg:flex-row gap-10 animate-in">
          {/* Sidebar Tabs */}
          <aside className="lg:w-1/4 space-y-6 lg:sticky lg:top-28 lg:h-fit">
            <div className="bg-slate-900/40 backdrop-blur-xl p-8 rounded-[32px] border border-white/10 shadow-2xl">
               <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-8">Navigation</h3>
               <nav className="space-y-2">
                  {[
                    { id: 'summary', label: 'Summary', icon: 'fa-file-lines' },
                    { id: 'flashcards', label: 'Flashcards', icon: 'fa-clone' },
                    { id: 'breakdown', label: 'Simple Words', icon: 'fa-brain' },
                    { id: 'test', label: 'Combat Test', icon: 'fa-shield-halved' },
                    { id: 'plan', label: 'Study Plan', icon: 'fa-calendar-days' },
                  ].map(tab => (
                    <button 
                      key={tab.id} 
                      onClick={() => setActiveTab(tab.id as any)} 
                      className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest transition-all border ${activeTab === tab.id ? 'bg-indigo-600 text-white border-indigo-400' : 'text-slate-500 border-transparent hover:bg-white/5 hover:text-white'}`}
                    >
                      <i className={`fas ${tab.icon} w-5`}></i>
                      {tab.label}
                    </button>
                  ))}
               </nav>
            </div>
            
            <div className="h-[400px] shadow-2xl">
              <ChatInterface chat={chatInstance} />
            </div>
          </aside>

          {/* Main Content View */}
          <section className="flex-1 bg-slate-900/30 backdrop-blur-2xl rounded-[48px] p-12 border border-white/5 shadow-2xl min-h-[800px]">
             <header className="mb-12 flex justify-between items-start">
               <div>
                  <h2 className="text-4xl font-black mb-2 uppercase tracking-tighter">{materials?.title}</h2>
                  <div className="flex gap-4 items-center">
                    <span className="px-3 py-1 bg-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-widest rounded-full border border-indigo-500/20">Learning Protocol Active</span>
                    <span className="text-slate-500 font-bold text-[10px] uppercase tracking-widest">{examLevel}</span>
                  </div>
               </div>
               <div className="text-right">
                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Stability</p>
                 <p className="text-green-500 font-black text-xs uppercase tracking-[0.2em]">Calibrated</p>
               </div>
             </header>

             <div className="relative">
                {activeTab === 'summary' && (
                  <div className="animate-in space-y-8">
                     <div className="p-10 bg-white/5 rounded-[40px] border border-white/10">
                        <h4 className="text-xs font-black text-indigo-500 uppercase tracking-[0.5em] mb-8">Executive Intel</h4>
                        <div className="text-lg text-slate-300 leading-relaxed whitespace-pre-wrap font-medium">
                          {materials?.examSummary}
                        </div>
                     </div>
                  </div>
                )}

                {activeTab === 'flashcards' && (
                  <div className="animate-in grid grid-cols-1 md:grid-cols-2 gap-8">
                    {materials?.keyTerms.map((term, i) => (
                      <FlashcardComponent key={i} card={{ question: term.term, answer: term.definition }} />
                    ))}
                  </div>
                )}

                {activeTab === 'breakdown' && (
                  <div className="animate-in space-y-6">
                    {materials?.conceptBreakdown.map((c, i) => (
                      <div key={i} className="p-10 bg-black/60 rounded-[40px] border border-indigo-500/10 hover:border-indigo-500/30 transition-all group">
                         <h4 className="text-2xl font-black text-white mb-4 uppercase tracking-tighter">{c.concept}</h4>
                         <p className="text-lg text-slate-300 mb-6 font-medium leading-relaxed">{c.simpleExplanation}</p>
                         <div className="p-6 bg-indigo-500/5 rounded-2xl border border-indigo-500/20 italic text-indigo-400 text-sm">
                           <span className="font-black uppercase tracking-widest mr-2">Analogy:</span> {c.analogy}
                         </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'test' && (
                  <div className="animate-in space-y-6">
                    {materials?.practiceTest.map((q, i) => (
                      <div key={i} className="p-10 bg-black/40 rounded-[32px] border border-white/5">
                        <div className="flex gap-4 mb-6 items-center">
                          <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">Question {i+1}</span>
                          <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{q.type}</span>
                        </div>
                        <p className="text-xl font-bold mb-8 text-white">{q.question}</p>
                        
                        {q.type === 'MCQ' && q.options ? (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {q.options.map((opt, oi) => (
                              <button
                                key={oi}
                                onClick={() => setUserAnswers({...userAnswers, [q.id]: opt})}
                                className={`p-5 rounded-2xl border-2 transition-all text-sm font-bold text-left ${userAnswers[q.id] === opt ? 'bg-indigo-600 border-indigo-400 text-white' : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/20'}`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <textarea 
                            value={userAnswers[q.id] || ''} 
                            onChange={(e) => setUserAnswers({...userAnswers, [q.id]: e.target.value})} 
                            placeholder="TYPE YOUR RESPONSE HERE..."
                            className="w-full h-32 bg-black/40 border border-white/10 rounded-2xl p-6 text-white font-medium outline-none focus:border-indigo-500/50"
                          />
                        )}
                      </div>
                    ))}
                    
                    <button 
                      onClick={handleEvaluate} 
                      disabled={state === AppState.EVALUATING}
                      className="w-full py-6 bg-white text-black rounded-[32px] font-black uppercase tracking-[0.5em] hover:bg-indigo-500 hover:text-white transition-all shadow-2xl"
                    >
                      {state === AppState.EVALUATING ? <i className="fas fa-cog fa-spin mr-2"></i> : null}
                      {state === AppState.EVALUATING ? 'EVALUATING PERFORMANCE...' : 'SUBMIT COMBAT TEST'}
                    </button>

                    {evaluation && (
                      <div className="mt-12 p-10 bg-indigo-900/10 border border-indigo-500/30 rounded-[40px] animate-in">
                         <h3 className="text-xl font-black text-white uppercase tracking-widest mb-8">Performance Evaluation</h3>
                         <div className="space-y-8">
                            <div className="bg-red-500/5 p-6 rounded-2xl border border-red-500/20">
                              <h4 className="text-[10px] font-black text-red-500 uppercase tracking-widest mb-4">Focus Areas</h4>
                              <div className="flex flex-wrap gap-2">
                                {evaluation.weakTopics.map((t, i) => (
                                  <span key={i} className="px-4 py-1.5 bg-red-500/20 rounded-full text-[10px] font-black text-red-400 uppercase tracking-widest">{t}</span>
                                ))}
                              </div>
                            </div>
                            <div className="space-y-4">
                              {evaluation.mistakeExplanations.map((m, i) => (
                                <div key={i} className="p-8 bg-black/40 border border-white/5 rounded-3xl">
                                   <p className="text-sm font-bold text-slate-400 mb-4">Issue: {m.whatWasWrong}</p>
                                   <div className="flex items-center gap-3 text-indigo-400 font-bold text-sm">
                                      <i className="fas fa-check-circle"></i>
                                      <span>Resolution: {m.correctLogic}</span>
                                   </div>
                                </div>
                              ))}
                            </div>
                            <div className="p-8 bg-green-500/5 rounded-3xl border border-green-500/20">
                              <p className="text-sm font-medium text-green-400 italic">"{evaluation.revisionAdvice}"</p>
                            </div>
                         </div>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'plan' && (
                  <div className="animate-in grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                     {materials?.studyPlan.map((step, i) => (
                       <div key={i} className="p-8 bg-black/40 border border-white/5 rounded-[32px] hover:border-indigo-500/30 transition-all">
                          <h4 className="text-xs font-black text-indigo-500 uppercase tracking-[0.4em] mb-6">{step.day}</h4>
                          <div className="space-y-3 mb-8">
                            {step.topics.map((t, ti) => (
                              <div key={ti} className="text-sm font-bold text-slate-300 flex items-center gap-3">
                                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></div> {t}
                              </div>
                            ))}
                          </div>
                          <div className="pt-6 border-t border-white/5 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                            Goal: {step.practiceGoal}
                          </div>
                       </div>
                     ))}
                  </div>
                )}
             </div>

             {/* Motivation Footer */}
             {materials?.motivation && (
               <div className="mt-20 pt-12 border-t border-white/5 text-center">
                  <p className="text-2xl font-black italic text-indigo-400/80 tracking-tight max-w-2xl mx-auto leading-tight">
                    "{materials.motivation}"
                  </p>
               </div>
             )}
          </section>
        </main>
      )}

      {/* Background Decor */}
      <div className="fixed top-[-10%] right-[-10%] -z-10 w-[800px] h-[800px] bg-indigo-900/10 rounded-full blur-[150px] opacity-40 animate-pulse pointer-events-none"></div>
      <div className="fixed bottom-[-10%] left-[-10%] -z-10 w-[600px] h-[600px] bg-cyan-900/10 rounded-full blur-[150px] opacity-40 pointer-events-none"></div>
    </div>
  );
};

export default App;

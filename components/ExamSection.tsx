
import React, { useState } from 'react';
import { ExamQuestion } from '../types';

interface ExamSectionProps {
  questions: ExamQuestion[];
}

export const ExamSection: React.FC<ExamSectionProps> = ({ questions }) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [showResults, setShowResults] = useState<Record<number, boolean>>({});

  const handleSelect = (qIdx: number, option: string) => {
    if (showResults[qIdx]) return;
    setSelectedAnswers({ ...selectedAnswers, [qIdx]: option });
  };

  const checkAnswer = (qIdx: number) => {
    setShowResults({ ...showResults, [qIdx]: true });
  };

  return (
    <div className="space-y-10">
      {questions.map((q, idx) => (
        <div key={idx} className="bg-black/40 p-10 rounded-[40px] border border-white/5 shadow-2xl transition-all hover:border-indigo-500/20 group">
          <div className="flex items-start gap-6 mb-8">
            <span className="flex-shrink-0 inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-lg font-black">
              {idx + 1}
            </span>
            <h3 className="text-2xl font-black text-white leading-tight">
              {q.question}
            </h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {q.options.map((option, optIdx) => {
              const isSelected = selectedAnswers[idx] === option;
              const isCorrect = q.correctAnswer === option;
              const revealed = showResults[idx];
              
              let bgColor = 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-300';
              if (isSelected) bgColor = 'bg-indigo-500/20 border-indigo-500 text-white font-bold';
              if (revealed) {
                if (isCorrect) bgColor = 'bg-green-500/20 border-green-500 text-green-400 font-black';
                else if (isSelected) bgColor = 'bg-red-500/20 border-red-500 text-red-400 font-black';
              }

              return (
                <button
                  key={optIdx}
                  onClick={() => handleSelect(idx, option)}
                  disabled={revealed}
                  className={`text-left p-6 rounded-2xl border-2 transition-all text-sm uppercase tracking-wide disabled:cursor-default ${bgColor}`}
                >
                  <div className="flex justify-between items-center">
                    <span>{option}</span>
                    {revealed && isCorrect && <i className="fas fa-check-double ml-2"></i>}
                    {revealed && isSelected && !isCorrect && <i className="fas fa-skull ml-2"></i>}
                  </div>
                </button>
              );
            })}
          </div>

          {!showResults[idx] ? (
            <button
              onClick={() => checkAnswer(idx)}
              disabled={!selectedAnswers[idx]}
              className={`w-full py-5 rounded-2xl font-black text-xs uppercase tracking-[0.3em] transition-all ${
                selectedAnswers[idx] 
                  ? 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-xl shadow-indigo-600/20' 
                  : 'bg-white/5 text-slate-600 border border-white/5 cursor-not-allowed'
              }`}
            >
              Verify Intelligence
            </button>
          ) : (
            <div className={`p-8 rounded-3xl border ${selectedAnswers[idx] === q.correctAnswer ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-red-500/10 border-red-500/30 text-red-400'}`}>
              <div className="flex items-start gap-4">
                <i className={`fas ${selectedAnswers[idx] === q.correctAnswer ? 'fa-bolt' : 'fa-circle-exclamation'} mt-1`}></i>
                <p className="text-sm font-bold leading-relaxed">
                  <span className="uppercase tracking-widest block mb-2 opacity-50">Correction Protocol:</span>
                  {q.explanation}
                </p>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

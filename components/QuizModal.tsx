
import React, { useState } from 'react';
import { QuizQuestion } from '../types';

interface QuizModalProps {
  question: QuizQuestion;
  onAnswer: (correct: boolean) => void;
}

const QuizModal: React.FC<QuizModalProps> = ({ question, onAnswer }) => {
  const [selected, setSelected] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  const handleSelect = (idx: number) => {
    if (isAnswered) return;
    setSelected(idx);
    setIsAnswered(true);
    
    // Delay feedback slightly for better UX
    setTimeout(() => {
      onAnswer(idx === question.correctAnswer);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-6">
      <div className="bg-slate-900 border-2 border-purple-500 rounded-3xl p-8 max-w-xl w-full shadow-[0_0_50px_rgba(168,85,247,0.3)] animate-in fade-in zoom-in duration-300">
        <div className="flex justify-between items-start mb-6">
          <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-xs font-bold uppercase tracking-widest border border-purple-500/30">
            Mystery Tile Challenge
          </span>
          <div className="text-4xl">🔮</div>
        </div>
        
        <h2 className="text-2xl font-bold mb-8 text-slate-100 leading-tight">
          {question.question}
        </h2>
        
        <div className="grid grid-cols-1 gap-4">
          {question.options.map((option, i) => {
            const isCorrect = i === question.correctAnswer;
            const isSelected = i === selected;
            
            let btnClass = "text-left p-5 rounded-2xl border-2 font-semibold transition-all duration-200 ";
            if (!isAnswered) {
              btnClass += "border-slate-700 bg-slate-800 hover:border-purple-400 hover:bg-slate-700 hover:translate-x-1";
            } else if (isCorrect) {
              btnClass += "border-green-500 bg-green-500/20 text-green-400";
            } else if (isSelected) {
              btnClass += "border-red-500 bg-red-500/20 text-red-400";
            } else {
              btnClass += "border-slate-800 bg-slate-800/30 text-slate-500 opacity-50";
            }

            return (
              <button
                key={i}
                onClick={() => handleSelect(i)}
                disabled={isAnswered}
                className={btnClass}
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-slate-700/50 flex items-center justify-center text-sm border border-slate-600">
                    {String.fromCharCode(65 + i)}
                  </span>
                  {option}
                  {isAnswered && isCorrect && <span className="ml-auto text-xl">✅</span>}
                  {isAnswered && isSelected && !isCorrect && <span className="ml-auto text-xl">❌</span>}
                </div>
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div className="mt-8 text-center animate-bounce">
            <span className={`text-lg font-bold ${selected === question.correctAnswer ? 'text-green-400' : 'text-red-400'}`}>
              {selected === question.correctAnswer ? '+3 Steps & +2 Pts!' : 'Wrong Answer! Ending Turn...'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizModal;


import React, { useState, useEffect, useRef } from 'react';
import { QuizQuestion } from '../types';
import { CheckCircle, XCircle, RefreshCw, Clock, Zap, Timer } from 'lucide-react';

interface QuizEngineProps {
  questions: QuizQuestion[];
  durationMinutes: number;
  onFinish: (score: number, total: number, timeTaken: string) => void;
  onReset: () => void;
}

export const QuizEngine: React.FC<QuizEngineProps> = ({ questions, durationMinutes, onFinish, onReset }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [answers, setAnswers] = useState<{questionIdx: number, selected: number, correct: number}[]>([]);
  
  // Timing State
  const [secondsRemaining, setSecondsRemaining] = useState(durationMinutes * 60);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!showResult && secondsRemaining > 0) {
      timerRef.current = setInterval(() => {
        setSecondsRemaining(prev => prev - 1);
        setSecondsElapsed(prev => prev + 1);
      }, 1000);
    } else if (secondsRemaining === 0 && !showResult) {
      handleAutoFinish();
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [showResult, secondsRemaining]);

  const handleAutoFinish = () => {
    setShowResult(true);
    const timeStr = formatTime(secondsElapsed);
    onFinish(score, questions.length, timeStr);
  };

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleNext = () => {
    if (selectedOption === null) return;

    const isCorrect = selectedOption === questions[currentIdx].correctAnswer;
    if (isCorrect) setScore(s => s + 1);

    const newAnswers = [...answers, { 
        questionIdx: currentIdx, 
        selected: selectedOption, 
        correct: questions[currentIdx].correctAnswer 
    }];
    setAnswers(newAnswers);

    if (currentIdx < questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
      setSelectedOption(null);
    } else {
      setShowResult(true);
      const timeStr = formatTime(secondsElapsed);
      onFinish(isCorrect ? score + 1 : score, questions.length, timeStr);
    }
  };

  if (showResult) {
    const avgTimePerQuestion = (secondsElapsed / questions.length).toFixed(1);
    
    return (
      <div className="bg-white rounded-[2.5rem] shadow-2xl p-8 md:p-12 max-w-3xl mx-auto border border-slate-100 animate-in zoom-in-95 duration-500">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-28 h-28 bg-blue-600 text-white rounded-[2rem] mb-6 shadow-xl shadow-blue-200">
            <span className="text-4xl font-black">{Math.round((score / questions.length) * 100)}%</span>
          </div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tighter">Evaluation Complete</h2>
          <p className="text-slate-500 mt-2 font-medium">Performance report for your mock attempt.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 text-center">
             <div className="flex justify-center mb-2 text-blue-600"><CheckCircle className="w-6 h-6" /></div>
             <p className="text-2xl font-black text-slate-800">{score}/{questions.length}</p>
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Correct Score</p>
          </div>
          <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 text-center">
             <div className="flex justify-center mb-2 text-indigo-600"><Clock className="w-6 h-6" /></div>
             <p className="text-2xl font-black text-slate-800">{formatTime(secondsElapsed)}</p>
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Duration</p>
          </div>
          <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 text-center">
             <div className="flex justify-center mb-2 text-amber-500"><Zap className="w-6 h-6" /></div>
             <p className="text-2xl font-black text-slate-800">{avgTimePerQuestion}s</p>
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Avg. per Question</p>
          </div>
        </div>

        <div className="space-y-6 max-h-[400px] overflow-y-auto pr-2 mb-10 custom-scrollbar">
          {questions.map((q, idx) => {
            const answer = answers[idx];
            return (
              <div key={idx} className={`p-6 rounded-[1.5rem] border-2 transition-all ${answer.selected === answer.correct ? 'bg-green-50/50 border-green-100' : 'bg-red-50/50 border-red-100'}`}>
                <div className="flex justify-between items-start mb-4">
                  <p className="font-black text-slate-800 leading-tight flex-1 pr-4">{idx + 1}. {q.question}</p>
                  {answer.selected === answer.correct ? <CheckCircle className="w-6 h-6 text-green-600 shrink-0" /> : <XCircle className="w-6 h-6 text-red-600 shrink-0" />}
                </div>
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-2">
                       <span className="text-[10px] font-black text-slate-400 uppercase">Your Choice:</span>
                       <span className={`font-bold ${answer.selected === answer.correct ? 'text-green-700' : 'text-red-700'}`}>{q.options[answer.selected]}</span>
                    </div>
                    {answer.selected !== answer.correct && (
                      <div className="flex items-center gap-2">
                         <span className="text-[10px] font-black text-slate-400 uppercase">Correct:</span>
                         <span className="font-bold text-green-700">{q.options[answer.correct]}</span>
                      </div>
                    )}
                  </div>
                  <div className="bg-white/80 p-4 rounded-2xl border border-slate-100">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">AI Explanation</p>
                    <p className="text-xs text-slate-600 font-medium leading-relaxed">{q.explanation}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button 
          onClick={onReset}
          className="w-full py-5 bg-slate-900 text-white font-black rounded-3xl shadow-xl hover:bg-blue-600 transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-sm"
        >
          <RefreshCw className="w-5 h-5" /> Retake New Session
        </button>
      </div>
    );
  }

  const q = questions[currentIdx];

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      {/* Quiz Header with Timer */}
      <div className="flex flex-col sm:flex-row justify-between items-center bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center font-black">
            {currentIdx + 1}
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Question Progress</p>
            <p className="font-black text-slate-800">{currentIdx + 1} of {questions.length}</p>
          </div>
        </div>

        <div className="flex-1 w-full sm:w-auto px-4">
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-blue-600 transition-all duration-700 ease-out shadow-[0_0_10px_rgba(37,99,235,0.4)]" 
              style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
            ></div>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-slate-900 text-white px-6 py-3 rounded-2xl shadow-xl">
          <Timer className={`w-5 h-5 ${secondsRemaining < 60 ? 'text-red-400 animate-ping' : 'text-blue-400 animate-pulse'}`} />
          <div className="text-right">
             <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Time Remaining</p>
             <p className={`text-lg font-mono font-black tabular-nums ${secondsRemaining < 60 ? 'text-red-400' : ''}`}>{formatTime(secondsRemaining)}</p>
          </div>
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-[3rem] shadow-xl p-8 md:p-12 border border-slate-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-full -translate-y-1/2 translate-x-1/2 -z-10"></div>
        <h3 className="text-2xl font-black text-slate-900 mb-10 leading-tight tracking-tight">{q.question}</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
          {q.options.map((option, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedOption(idx)}
              className={`text-left p-6 rounded-[1.5rem] border-2 transition-all flex items-center justify-between group relative overflow-hidden ${
                selectedOption === idx 
                ? 'border-blue-600 bg-blue-50 text-blue-800 shadow-lg shadow-blue-500/10' 
                : 'border-slate-50 hover:border-blue-200 text-slate-600 bg-slate-50/50 hover:bg-white'
              }`}
            >
              <div className="flex items-center gap-4 relative z-10">
                <span className={`w-10 h-10 flex items-center justify-center rounded-xl text-sm font-black transition-all ${
                  selectedOption === idx ? 'bg-blue-600 text-white scale-110' : 'bg-white text-slate-400 group-hover:text-blue-500 shadow-sm'
                }`}>
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="font-bold">{option}</span>
              </div>
              {selectedOption === idx && <div className="absolute top-0 right-0 p-2"><CheckCircle className="w-5 h-5 text-blue-600" /></div>}
            </button>
          ))}
        </div>

        <button
          disabled={selectedOption === null}
          onClick={handleNext}
          className={`w-full py-5 rounded-[2rem] font-black shadow-2xl transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-sm ${
            selectedOption === null 
            ? 'bg-slate-200 text-slate-400 cursor-not-allowed opacity-50' 
            : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-300 transform hover:-translate-y-1 active:scale-95'
          }`}
        >
          {currentIdx === questions.length - 1 ? 'Evaluate & Finalize' : 'Confirm & Next'}
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

// Internal icon for button
const ArrowRight = ({ className }: { className: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 7l5 5m0 0l-5 5m5-5H6" />
  </svg>
);

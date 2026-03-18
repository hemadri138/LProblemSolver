import React, { useState, useEffect } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark, prism } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { 
  Copy, 
  Trash2, 
  Play, 
  Loader2, 
  Check, 
  Terminal, 
  Code2, 
  Sun, 
  Moon,
  Github,
  Zap,
  RefreshCw,
  Sparkles,
  Key,
  Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from './lib/utils';

const LANGUAGES = [
  { id: 'python', label: 'Python' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'java', label: 'Java' },
  { id: 'cpp', label: 'C++' },
];

function App() {
  const [problemText, setProblemText] = useState('');
  const [language, setLanguage] = useState('python');
  const [solution, setSolution] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  
  // API Key from Environment variable
  const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;
  const isKeyMissing = !geminiKey || geminiKey === 'your_gemini_key_here' || geminiKey.length < 10;

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleClear = () => {
    setProblemText('');
    setSolution('');
  };

  const insertSample = () => {
    setProblemText(`Two Sum
Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.
You may assume that each input would have exactly one solution, and you may not use the same element twice.
You can return the answer in any order.

Example 1:
Input: nums = [2,7,11,15], target = 9
Output: [0,1]
Explanation: Because nums[0] + nums[1] == 9, we return [0, 1].`);
  };

  const handleCopy = () => {
    if (!solution) return;
    navigator.clipboard.writeText(solution).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const solveWithAI = async () => {
    if (isKeyMissing) {
      alert(`Missing Gemini API Key! Please add VITE_GEMINI_API_KEY to your .env file.`);
      return;
    }

    if (!problemText.trim()) {
      alert("Please paste a problem description first.");
      return;
    }

    setLoading(true);
    setSolution('');

    try {
      const genAI = new GoogleGenerativeAI(geminiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
      
      const prompt = `You are a high-level algorithm expert. Solve the LeetCode problem below in ${language}. 
      
      CRITICAL INSTRUCTIONS:
      1. Respond ONLY with the code solution. No conversational filler.
      2. USE HUMANIZED CODE: descriptive variable names (e.g., 'remainingTarget' instead of 't'), clear logic, and meaningful comments.
      3. Include a detailed O(n) complexity analysis at the top as a multi-line comment.
      4. Format the code correctly for ${language}.
      
      PROBLEM DESCRIPTION:
      ${problemText}`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      let aiResponse = response.text().trim();
      
      // Sanitization: Remove markdown code fences if AI includes them
      if (aiResponse.includes('```')) {
         const lines = aiResponse.split('\n');
         aiResponse = lines.filter(line => !line.startsWith('```')).join('\n');
      }

      setSolution(aiResponse);

    } catch (error) {
      console.error("Gemini Error:", error);
      
      let errorMsg = error.message;
      if (errorMsg.includes('404')) {
        errorMsg += "\n\nTip: The model may have changed. Verify your API key at aistudio.google.com";
      }
      
      setSolution(`// AI Solver Error (Gemini):\n// ${errorMsg}\n\n// Suggestion: Verify your API key and internet connection.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 font-sans transition-colors duration-500 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-2xl border-b border-neutral-200 dark:border-neutral-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-brand w-11 h-11 rounded-[1.2rem] flex items-center justify-center text-white shadow-xl shadow-brand/20 relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent group-hover:from-white/40 transition-all"></div>
              <Sparkles size={22} className="text-white relative z-10 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight leading-none">LeetCode <span className="text-brand">Gemini Solver</span></h1>
              <p className="text-[10px] text-neutral-500 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                Hyper-Light Core • 
                {isKeyMissing ? (
                   <span className="text-red-500 bg-red-500/10 px-1.5 py-0.5 rounded border border-red-500/20 lowercase tracking-normal font-bold flex items-center gap-1">
                      <AlertCircle size={10} /> key required
                   </span>
                ) : (
                  <span className="text-green-500 bg-green-500/10 px-1.5 py-0.5 rounded border border-green-500/20 lowercase tracking-normal font-bold flex items-center gap-1">
                      <Globe size={10} /> model ready
                   </span>
                )}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-3 rounded-2xl hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400 transition-all border border-neutral-200 dark:border-neutral-700 shadow-sm hover:shadow-md"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <a 
              href="https://github.com" 
              className="hidden sm:flex items-center gap-2 px-5 py-2.5 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 rounded-2xl text-[13px] font-black hover:opacity-90 transition-opacity shadow-lg shadow-black/10"
            >
              <Github size={16} /> Source
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 h-full min-h-[700px]">
          
          {/* Left Panel - Input */}
          <section className="flex flex-col gap-5 h-full relative">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-2 text-neutral-400">
                <Code2 size={16} className="text-brand" />
                <span className="text-[11px] font-black uppercase tracking-[0.25em]">Problem Definition</span>
              </div>
              <div className="flex items-center gap-4">
                <button onClick={insertSample} className="text-[11px] font-black uppercase tracking-widest text-brand hover:underline underline-offset-4">Insert Sample</button>
                <div className="w-[1px] h-3 bg-neutral-200 dark:bg-neutral-800" />
                <button onClick={handleClear} className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-neutral-400 hover:text-red-500 transition-colors">
                  <Trash2 size={13} />
                  Clear
                </button>
              </div>
            </div>
            
            <div className="relative flex-1 group min-h-[450px]">
              <textarea
                value={problemText}
                onChange={(e) => setProblemText(e.target.value)}
                placeholder="Paste your LeetCode problem here..."
                className="w-full h-full p-10 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-[3.5rem] shadow-sm focus:ring-[12px] focus:ring-brand/5 focus:border-brand transition-all resize-none font-mono text-[15px] leading-relaxed outline-none"
              />
              
              {isKeyMissing && (
                <div className="absolute inset-x-0 bottom-10 px-8 pointer-events-none">
                   <div className="max-w-md mx-auto p-8 bg-white/95 dark:bg-neutral-800/95 backdrop-blur-xl border-2 border-brand/20 dark:border-brand/40 rounded-[3rem] shadow-2xl pointer-events-auto ring-[20px] ring-brand/5">
                      <div className="w-16 h-16 bg-brand/10 rounded-[1.5rem] flex items-center justify-center mx-auto mb-5 border border-brand/20 shadow-inner">
                        <Key size={32} className="text-brand animate-bounce" />
                      </div>
                      <h3 className="text-[16px] font-black uppercase tracking-widest mb-3 text-center">API Activation</h3>
                      <p className="text-[12px] text-neutral-500 leading-relaxed mb-6 text-center px-4 font-medium">To enable the solver, please paste your Gemini API Key into the <b>.env</b> file.</p>
                      <div className="flex flex-col gap-3">
                         <div className="p-4 bg-neutral-50 dark:bg-neutral-950 rounded-2xl border border-neutral-100 dark:border-neutral-800 text-center font-mono text-[11px] text-neutral-400 select-all tracking-tighter shadow-sm">
                            VITE_GEMINI_API_KEY=your_key_here
                         </div>
                         <a href="https://aistudio.google.com/app/apikey" target="_blank" className="text-[10px] font-black text-brand text-center uppercase tracking-widest hover:underline mt-2 flex items-center justify-center gap-2">
                            Get Free Key <Sparkles size={10} />
                         </a>
                      </div>
                   </div>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-5 mt-4">
              <div className="relative w-full sm:w-60">
                <select 
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full appearance-none px-8 py-5 bg-white dark:bg-neutral-900 border-2 border-neutral-100 dark:border-neutral-800 rounded-[1.5rem] text-[15px] font-black focus:ring-4 focus:ring-brand/10 focus:border-brand outline-none transition-all cursor-pointer hover:border-neutral-300 dark:hover:border-neutral-500 shadow-sm"
                >
                  {LANGUAGES.map(lang => (
                    <option key={lang.id} value={lang.id}>{lang.label}</option>
                  ))}
                </select>
                <div className="absolute right-8 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-300">
                   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                </div>
              </div>
              
              <button
                disabled={loading || isKeyMissing}
                onClick={solveWithAI}
                className={cn(
                  "w-full h-[68px] rounded-[1.5rem] font-black uppercase tracking-[0.25em] text-[13px] flex items-center justify-center gap-3 transition-all active:scale-[0.98] shadow-2xl relative overflow-hidden",
                  loading || isKeyMissing
                    ? "bg-neutral-200 dark:bg-neutral-800 text-neutral-400 cursor-not-allowed shadow-none" 
                    : "bg-brand hover:bg-brand-hover text-white shadow-brand/30 ring-0 hover:ring-[10px] hover:ring-brand/10"
                )}
              >
                {loading ? (
                  <>
                    <RefreshCw size={20} className="animate-spin text-white" />
                    Synthesizing...
                  </>
                ) : (
                  <>
                    <Zap size={22} fill="currentColor" className="text-white" />
                    Humanize with Gemini
                  </>
                )}
                {/* Visual Flair */}
                {!loading && !isKeyMissing && <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 -mr-12 -mt-12 rounded-full blur-2xl"></div>}
              </button>
            </div>
          </section>

          {/* Right Panel - Output */}
          <section className="flex flex-col gap-5 h-full">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-2 text-neutral-400">
                <Terminal size={16} className="text-neutral-300" />
                <span className="text-[11px] font-black uppercase tracking-[0.25em]">Solution Analysis</span>
              </div>
              <button 
                onClick={handleCopy}
                disabled={!solution}
                className={cn(
                  "flex items-center gap-2 text-[11px] font-black uppercase tracking-widest px-6 py-3 rounded-2xl transition-all border-2 shadow-sm",
                  !solution 
                    ? "text-neutral-300 dark:text-neutral-700 border-transparent cursor-not-allowed" 
                    : "text-neutral-600 dark:text-neutral-300 border-neutral-100 dark:border-neutral-800 hover:bg-white dark:hover:bg-neutral-900 hover:border-brand/20"
                )}
              >
                {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                {copied ? 'Copied' : 'Copy Solution'}
              </button>
            </div>

            <div className="flex-1 bg-white dark:bg-neutral-900 border-2 border-neutral-100 dark:border-neutral-800 rounded-[3.5rem] shadow-sm overflow-hidden relative group">
              <AnimatePresence mode="wait">
                {solution ? (
                  <motion.div
                    key="solution"
                    initial={{ opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -40 }}
                    className="h-full overflow-auto scrollbar-hide"
                  >
                    <SyntaxHighlighter
                      language={language === 'cpp' ? 'cpp' : language}
                      style={darkMode ? atomDark : prism}
                      customStyle={{
                        margin: 0,
                        padding: '3rem',
                        fontSize: '15px',
                        lineHeight: '2.0',
                        height: '100%',
                        backgroundColor: 'transparent',
                      }}
                    >
                      {solution}
                    </SyntaxHighlighter>
                  </motion.div>
                ) : (
                  <div key="empty" className="h-full flex flex-col items-center justify-center text-neutral-400 p-12 text-center bg-dots">
                    <div className="w-24 h-24 rounded-[2.5rem] bg-neutral-50 dark:bg-neutral-800 flex items-center justify-center mb-10 shadow-inner ring-4 ring-neutral-100 dark:ring-neutral-800 relative group-hover:scale-110 transition-transform duration-500">
                       <Globe size={40} className="text-brand/30 dark:text-brand/50" />
                       <div className="absolute inset-0 bg-brand/5 dark:bg-brand/10 rounded-[2.5rem] animate-pulse"></div>
                    </div>
                    <h3 className="text-[14px] font-black uppercase tracking-[0.3em] text-neutral-900 dark:text-white mb-4">Gemini Processor Idle</h3>
                    <p className="text-[13px] text-neutral-500 max-w-[320px] leading-relaxed font-semibold">Paste a LeetCode problem description to generate highly readable, production-grade solutions using Google's Flash AI core.</p>
                  </div>
                )}
              </AnimatePresence>
              
              {loading && (
                <div className="absolute inset-0 bg-white/80 dark:bg-neutral-950/80 backdrop-blur-3xl flex items-center justify-center z-10 transition-all duration-700">
                   <div className="flex flex-col items-center gap-10">
                      <div className="relative">
                        <div className="w-24 h-24 rounded-[2.5rem] border-[6px] border-brand/10 border-t-brand animate-spin shadow-[0_0_50px_rgba(14,165,233,0.3)] duration-1000" />
                        <div className="absolute inset-0 flex items-center justify-center">
                           <Sparkles size={32} className="text-brand animate-pulse" />
                        </div>
                      </div>
                      <div className="flex flex-col items-center gap-3">
                        <span className="text-[12px] font-black uppercase tracking-[0.4em] text-neutral-900 dark:text-white">Analyzing & Synthesizing</span>
                        <div className="flex gap-2">
                           <motion.div animate={{ scale: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.5 }} className="w-2 h-2 bg-brand rounded-full" />
                           <motion.div animate={{ scale: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0.3 }} className="w-2 h-2 bg-brand rounded-full" />
                           <motion.div animate={{ scale: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0.6 }} className="w-2 h-2 bg-brand rounded-full" />
                        </div>
                      </div>
                   </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto w-full px-6 py-12 border-t border-neutral-100 dark:border-neutral-900/50 flex flex-col sm:flex-row items-center justify-between gap-12 mt-10">
        <div className="flex items-center gap-10">
           <div className="flex items-center gap-4">
              <span className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.6)]"></span>
              <span className="text-[11px] font-black uppercase tracking-[0.2em] text-neutral-400 dark:text-neutral-500">Node Status: Optimized</span>
           </div>
           <p className="text-[11px] font-black uppercase tracking-widest text-brand bg-brand/5 px-4 py-2 rounded-xl border border-brand/10">Engine • Gemini 2.0 Flash</p>
        </div>
        <div className="flex flex-col sm:items-end gap-2 text-center sm:text-right">
           <p className="text-[11px] font-black uppercase tracking-[0.3em] text-neutral-300 dark:text-neutral-700">Dedicated AI Solver Core</p>
           <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-300 dark:text-neutral-800">No telemetry • 100% Private Computing</p>
        </div>
      </footer>
    </div>
  );
}

export default App;

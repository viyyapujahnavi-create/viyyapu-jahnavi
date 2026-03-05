import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  CheckCircle, 
  ChevronRight, 
  LayoutDashboard, 
  LogOut, 
  Search, 
  Bookmark,
  MessageSquare,
  BrainCircuit,
  GraduationCap,
  Menu,
  X,
  Send,
  Loader2,
  Zap,
  Globe,
  PenTool,
  Lightbulb,
  AlertCircle
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { SYLLABUS, type Topic, type Unit } from './constants';
import { generateTopicContent, generateTopicImage, chatWithAI } from './services/geminiService';
import ReactMarkdown from 'react-markdown';
import 'katex/dist/katex.min.css';
import { InlineMath, BlockMath } from 'react-katex';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

const MathText = ({ content }: { content: any }) => {
  if (!content) return null;
  const textContent = typeof content === 'string' ? content : JSON.stringify(content);
  return (
    <div className="math-text-container prose prose-slate prose-p:mb-10 prose-p:leading-relaxed max-w-none">
      <ReactMarkdown>{textContent}</ReactMarkdown>
    </div>
  );
};

// --- Pages ---

const LoginPage = ({ onLogin }: { onLogin: (roll: string, section: string) => void }) => {
  const [roll, setRoll] = useState('');
  const [section, setSection] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleLogin = () => {
    // Validation: 24NM1A4601 to 24NM1A4653
    const regex = /^24NM1A46(0[1-9]|[1-4][0-9]|5[0-3])$/;
    if (roll.length < 10 || !regex.test(roll)) {
      setError('invalid');
      return;
    }
    setError(null);
    onLogin(roll, section);
  };

  return (
    <div className="min-h-screen dual-shade-bg flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white/95 backdrop-blur-xl p-10 rounded-[2.5rem] shadow-2xl max-w-md w-full border border-white/20"
      >
        <div className="flex flex-col items-center mb-10">
          <div className="bg-gradient-to-br from-indigo-600 to-blue-500 p-4 rounded-2xl shadow-lg shadow-indigo-200 mb-6">
            <GraduationCap className="text-white w-10 h-10" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-900 to-blue-700 bg-clip-text text-transparent">EngMath Portal</h1>
          <p className="text-slate-500 text-center mt-3 font-medium">Interactive Engineering Mathematics</p>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Roll Number</label>
            <input 
              type="text" 
              value={roll}
              onChange={(e) => {
                setRoll(e.target.value.toUpperCase());
                if (error) setError(null);
              }}
              className={cn(
                "w-full px-5 py-4 rounded-2xl border-2 outline-none transition-all font-medium text-lg",
                error ? "border-red-100 bg-red-50 text-red-900 focus:border-red-500" : "border-slate-100 bg-slate-50 focus:border-indigo-500 focus:bg-white"
              )}
              placeholder="24NM1A46XX"
            />
            {error && <p className="text-red-500 text-sm mt-2 ml-1 font-bold flex items-center gap-1"><AlertCircle className="w-4 h-4" /> {error}</p>}
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Section</label>
            <input 
              type="text" 
              value={section}
              onChange={(e) => setSection(e.target.value.toUpperCase())}
              className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 bg-slate-50 outline-none focus:border-indigo-500 focus:bg-white transition-all font-medium text-lg"
              placeholder="e.g. CSE-A"
            />
          </div>
          <button 
            onClick={handleLogin}
            disabled={!roll || !section}
            className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 disabled:from-slate-300 disabled:to-slate-300 text-white font-bold py-5 rounded-2xl transition-all mt-6 flex items-center justify-center gap-3 shadow-xl shadow-indigo-100 active:scale-[0.98]"
          >
            Enter Portal <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const Dashboard = ({ user, progress, onSelectTopic }: { user: any, progress: any[], onSelectTopic: (t: Topic) => void }) => {
  const completedCount = progress.filter(p => p.completed).length;
  const totalTopics = SYLLABUS.reduce((acc, unit) => acc + unit.topics.length, 0);
  const percentage = Math.round((completedCount / totalTopics) * 100);

  return (
    <div className="space-y-10">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Welcome, {user.roll_number}</h1>
          <p className="text-slate-500 text-lg mt-1">Section: {user.section} | Your learning journey continues here.</p>
        </div>
        <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-6">
          <div className="relative w-20 h-20">
            <svg className="w-full h-full" viewBox="0 0 36 36">
              <path className="text-slate-100" strokeDasharray="100, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3.5" />
              <path className="text-indigo-600" strokeDasharray={`${percentage}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center text-sm font-bold text-slate-800">{percentage}%</div>
          </div>
          <div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-1">Overall Progress</div>
            <div className="text-2xl font-bold text-slate-900">{completedCount} / {totalTopics} <span className="text-sm text-slate-400 font-medium">Topics</span></div>
          </div>
        </div>
      </header>

      <div className="bg-gradient-to-br from-indigo-900 to-blue-900 rounded-[2.5rem] p-12 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full -ml-32 -mb-32 blur-3xl" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-5 mb-8">
            <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-md border border-white/10">
              <Zap className="text-white w-8 h-8" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-white">Ready to learn?</h2>
              <p className="text-blue-100/70 text-lg">Select a topic from the syllabus in the sidebar to begin.</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-8 bg-white/5 rounded-3xl border border-white/10 backdrop-blur-sm hover:bg-white/10 transition-all group">
              <h3 className="font-bold text-white text-xl mb-3 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-400" />
                Track Progress
              </h3>
              <p className="text-blue-100/60 leading-relaxed">Your progress is updated automatically as you complete quizzes and practice problems.</p>
            </div>
            <div className="p-8 bg-white/5 rounded-3xl border border-white/10 backdrop-blur-sm hover:bg-white/10 transition-all group">
              <h3 className="font-bold text-white text-xl mb-3 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-indigo-400" />
                Interactive AI
              </h3>
              <p className="text-blue-100/60 leading-relaxed">Use the AI Tutor in any topic to get personalized explanations and help with difficult concepts.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const TopicPage = ({ topic, user, onBack, onToggleBookmark, isBookmarked }: { 
  topic: Topic, 
  user: any, 
  onBack: () => void,
  onToggleBookmark: (id: string) => void,
  isBookmarked: boolean
}) => {
  const [content, setContent] = useState<any>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'theory' | 'application' | 'examples' | 'practice' | 'quiz'>('theory');
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<{role: 'user' | 'ai', text: string}[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const loadContent = async () => {
    setLoading(true);
    setError(null);
    setImageUrl(null);
    setContent(null);
    
    try {
      // Load text content first for speed
      const data = await generateTopicContent(topic.title);
      if (!data || Object.keys(data).length === 0) {
        throw new Error("Failed to load content. Please try again.");
      }
      setContent(data);
      setLoading(false); // Show text immediately

      // Load image in background
      generateTopicImage(topic.title).then(img => {
        setImageUrl(img);
      }).catch(err => {
        console.error("Background image load failed", err);
        setImageUrl(`https://picsum.photos/seed/${encodeURIComponent(topic.title)}/800/400`);
      });

    } catch (err: any) {
      console.error(err);
      let msg = err.message || "An unexpected error occurred.";
      if (msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")) {
        msg = "The shared AI quota has been exceeded. Please connect your own API key in the 'Video Tutorial' tab to continue.";
      } else if (msg.includes("403") || msg.includes("PERMISSION_DENIED")) {
        msg = "Access denied. This usually happens if the API key is invalid or lacks permissions. Try connecting your own key in the 'Video Tutorial' tab.";
      }
      setError(msg);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContent();
  }, [topic]);

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;
    const msg = chatInput;
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: msg }]);
    setChatLoading(true);
    try {
      const aiResponse = await chatWithAI(topic.title, msg, chatMessages);
      setChatMessages(prev => [...prev, { role: 'ai', text: aiResponse || 'Sorry, I could not process that.' }]);
    } catch (err) {
      console.error(err);
    } finally {
      setChatLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
        <p className="text-slate-500 font-medium">Generating high-quality content for {topic.title}...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4 text-center px-4">
        <div className="bg-red-50 p-4 rounded-full mb-2">
          <X className="w-8 h-8 text-red-600" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Oops! Something went wrong</h2>
        <p className="text-slate-500 max-w-md">{error}</p>
        <button 
          onClick={loadContent}
          className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-bold"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-all font-bold group">
          <ChevronRight className="w-5 h-5 rotate-180 group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
        </button>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => onToggleBookmark(topic.id)}
            className={cn(
              "p-3 rounded-2xl border transition-all shadow-sm",
              isBookmarked ? "bg-yellow-50 border-yellow-200 text-yellow-600" : "bg-white border-slate-200 text-slate-400 hover:text-slate-600"
            )}
          >
            <Bookmark className={cn("w-5 h-5", isBookmarked && "fill-current")} />
          </button>
          <button 
            onClick={() => setChatOpen(true)}
            className="flex items-center gap-3 bg-indigo-600 text-white px-6 py-3 rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 font-bold"
          >
            <MessageSquare className="w-5 h-5" /> Ask AI Tutor
          </button>
        </div>
      </div>

      <div className="bg-gradient-to-br from-indigo-900 to-blue-900 rounded-[2.5rem] p-12 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full -ml-32 -mb-32 blur-3xl" />
        
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <span className="bg-white/10 px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] backdrop-blur-md border border-white/10">
                  Unit {topic.unit}
                </span>
              </div>
              <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight">{topic.title}</h1>
              <p className="text-blue-100/70 text-xl max-w-2xl font-medium leading-relaxed">
                {content?.summary || "Master the core concepts with our interactive AI-powered learning modules."}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
        <div className="p-10">
          <div className="flex border-b border-slate-100 mb-10 overflow-x-auto custom-scrollbar">
            {(['theory', 'application', 'examples', 'practice', 'quiz'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "px-8 py-5 text-xs font-black uppercase tracking-[0.2em] transition-all border-b-4 -mb-px whitespace-nowrap",
                  activeTab === tab ? "border-indigo-600 text-indigo-600" : "border-transparent text-slate-400 hover:text-slate-600"
                )}
              >
                {tab === 'application' ? 'Real-world' : tab}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="prose prose-slate max-w-none"
            >
              {activeTab === 'theory' && (
                <div className="space-y-8">
                  <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm">
                    <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                      <BookOpen className="w-6 h-6 text-blue-600" />
                      Concept Overview
                    </h3>
                    <MathText content={content?.theory || ""} />
                  </div>

                  {content?.formulas && content.formulas.length > 0 && (
                    <div className="space-y-6">
                      <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                        <Zap className="w-6 h-6 text-yellow-500" />
                        Key Formulas
                      </h3>
                      <div className="grid grid-cols-1 gap-4">
                        {content.formulas.map((f: any, i: number) => (
                          <div key={i} className="bg-white p-6 rounded-2xl border-2 border-slate-100 shadow-sm hover:border-blue-200 transition-colors">
                            <div className="flex flex-col md:flex-row md:items-center gap-4">
                              <div className="flex-1">
                                <div className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-1">{f.name}</div>
                                <div className="text-sm text-slate-500 leading-relaxed">{f.description}</div>
                              </div>
                              <div className="bg-slate-50 px-6 py-4 rounded-xl border border-slate-100 flex items-center justify-center min-w-[200px]">
                                <div className="text-2xl font-mono text-slate-900">
                                  <MathText content={f.formula} />
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-8 p-6 bg-slate-50 rounded-2xl border border-slate-100">
                    <h3 className="font-bold text-xl mb-6">Quick Concept Checks</h3>
                    <div className="space-y-8">
                      {content?.conceptChecks && content.conceptChecks.length > 0 ? (
                        content.conceptChecks.map((check: any, i: number) => (
                          <div key={i} className="flex gap-4">
                            <div className="bg-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border border-slate-200 shrink-0 shadow-sm">{i+1}</div>
                            <div className="flex-1">
                              <div className="text-slate-800 font-semibold text-lg mb-4">
                                <MathText content={check.question} />
                              </div>
                              <details className="mt-2 group">
                                <summary className="text-sm text-blue-600 cursor-pointer font-bold hover:text-blue-700 transition-colors list-none flex items-center gap-2">
                                  <span className="bg-blue-100 px-2 py-1 rounded text-xs uppercase tracking-wider">Check Answer</span>
                                </summary>
                                <div className="mt-4 p-4 bg-white rounded-xl border border-blue-100 shadow-sm animate-in fade-in slide-in-from-top-2">
                                  <div className="text-green-600 font-bold">
                                    <MathText content={check.answer} />
                                  </div>
                                </div>
                              </details>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-10 text-slate-400 italic">No concept checks available.</div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'application' && (
                <div className="space-y-8">
                  <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100">
                    <div className="relative h-80 bg-slate-900">
                      {imageUrl ? (
                        <motion.img 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 0.8 }}
                          src={imageUrl} 
                          alt={topic.title} 
                          className="w-full h-full object-cover" 
                          referrerPolicy="no-referrer" 
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 gap-3">
                          <Loader2 className="w-6 h-6 animate-spin" />
                          <span className="text-xs font-bold uppercase tracking-widest">Visualizing Application...</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent" />
                      <div className="absolute bottom-8 left-8 right-8">
                        <h3 className="text-white text-2xl font-bold mb-2">Engineering Application</h3>
                        <p className="text-slate-300 text-sm max-w-2xl">How {topic.title} is used in real-world engineering projects.</p>
                      </div>
                    </div>
                    <div className="p-8">
                      <div className="bg-blue-50 p-8 rounded-2xl border border-blue-100">
                        <div className="flex items-start gap-4">
                          <div className="bg-blue-600 p-3 rounded-xl text-white shadow-lg">
                            <Globe className="w-6 h-6" />
                          </div>
                          <div>
                            <h4 className="text-blue-900 font-bold text-lg mb-2">Practical Use Case</h4>
                            <p className="text-blue-800 leading-relaxed text-lg italic">
                              "{content?.realWorldApplication}"
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'examples' && (
                <div className="space-y-12">
                  {content?.solvedExamples && content.solvedExamples.length > 0 ? (
                    content.solvedExamples.map((ex: any, i: number) => (
                      <div key={i} className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                        <div className="flex items-center gap-3 mb-8">
                          <div className="bg-blue-100 text-blue-700 px-4 py-1 rounded-full text-sm font-bold uppercase tracking-widest">Example {i+1}</div>
                        </div>
                        <div className="mb-10 text-xl font-medium text-slate-800 leading-relaxed">
                          <MathText content={ex.problem} />
                        </div>
                        <div className="bg-slate-50 p-8 rounded-2xl border border-slate-100">
                          <div className="text-xs font-bold text-slate-400 uppercase mb-10 tracking-[0.2em] flex items-center gap-2">
                            <div className="h-px bg-slate-200 flex-1" />
                            Step-by-step Solution
                            <div className="h-px bg-slate-200 flex-1" />
                          </div>
                          <div className="space-y-12 text-slate-700">
                            <MathText content={ex.solution} />
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-20 text-slate-400">No examples available for this topic.</div>
                  )}
                </div>
              )}

              {activeTab === 'practice' && (
                <div className="space-y-8">
                  {content?.practiceProblems && content.practiceProblems.length > 0 ? (
                    content.practiceProblems.map((p: any, i: number) => (
                      <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                        <h3 className="text-green-600 font-bold mb-4">Practice Problem {i+1}</h3>
                        <div className="mb-6">
                          <MathText content={p.problem} />
                        </div>
                        <details className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                          <summary className="text-sm font-bold text-slate-600 cursor-pointer">Need a hint?</summary>
                          <p className="mt-2 text-slate-600 text-sm italic">{p.hint}</p>
                        </details>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-20 text-slate-400">No practice problems available.</div>
                  )}
                </div>
              )}

              {activeTab === 'quiz' && (
                <div className="space-y-12">
                  {content?.quiz && content.quiz.length > 0 ? (
                    content.quiz.map((q: any, i: number) => (
                      <div key={i} className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm">
                        <div className="flex items-center gap-3 mb-6">
                          <span className="bg-blue-600 text-white w-8 h-8 rounded-lg flex items-center justify-center font-bold">Q{i+1}</span>
                          <div className="font-bold text-xl text-slate-800">
                            <MathText content={q.question} />
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                          {q.options?.map((opt: string, j: number) => (
                            <button 
                              key={j}
                              className="text-left p-5 rounded-2xl border-2 border-slate-100 hover:border-blue-500 hover:bg-blue-50 transition-all text-base font-medium text-slate-700 shadow-sm"
                            >
                              <MathText content={opt} />
                            </button>
                          ))}
                        </div>

                        <details className="group">
                          <summary className="text-sm font-bold text-blue-600 cursor-pointer hover:text-blue-700 transition-colors list-none flex items-center gap-2">
                            <span className="bg-blue-100 px-3 py-1.5 rounded-full text-xs uppercase tracking-widest">Check Answer & Explanation</span>
                          </summary>
                          <div className="mt-6 p-6 bg-green-50 rounded-2xl border border-green-100 shadow-inner animate-in fade-in zoom-in-95 duration-200">
                            <div className="flex items-center gap-2 text-green-800 font-bold mb-3">
                              <CheckCircle className="w-5 h-5" />
                              <span>Correct Answer: {q.correctAnswer}</span>
                            </div>
                            <div className="text-green-700 leading-relaxed">
                              <MathText content={q.explanation} />
                            </div>
                          </div>
                        </details>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-20 text-slate-400">No quiz available for this topic.</div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* AI Chat Sidebar/Modal */}
      <AnimatePresence>
        {chatOpen && (
          <motion.div 
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            className="fixed inset-y-0 right-0 w-full md:w-96 bg-white shadow-2xl z-50 flex flex-col border-l border-slate-100"
          >
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-blue-600 text-white">
              <div className="flex items-center gap-2">
                <BrainCircuit className="w-5 h-5" />
                <span className="font-bold">Math Tutor AI</span>
              </div>
              <button onClick={() => setChatOpen(false)} className="p-1 hover:bg-blue-700 rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div className="bg-slate-100 p-3 rounded-2xl rounded-tl-none text-sm text-slate-700 max-w-[85%]">
                Hi! I'm your AI tutor. Ask me anything about <strong>{topic.title}</strong>.
              </div>
              {chatMessages.map((m, i) => (
                <div 
                  key={i} 
                  className={cn(
                    "p-3 rounded-2xl text-sm max-w-[85%]",
                    m.role === 'user' 
                      ? "bg-blue-600 text-white ml-auto rounded-tr-none" 
                      : "bg-slate-100 text-slate-700 rounded-tl-none"
                  )}
                >
                  <MathText content={m.text} />
                </div>
              ))}
              {chatLoading && (
                <div className="bg-slate-100 p-3 rounded-2xl rounded-tl-none text-sm text-slate-700 max-w-[85%] flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Thinking...
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-100">
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ask a question..."
                  className="flex-1 px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
                <button 
                  onClick={handleSendMessage}
                  className="bg-blue-600 text-white p-2 rounded-xl hover:bg-blue-700 transition-colors"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [progress, setProgress] = useState<any[]>([]);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [activeTopic, setActiveTopic] = useState<Topic | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    // Session is not persisted as per user request
  }, []);

  const fetchUserData = async (studentId: number) => {
    try {
      const [progRes, bookRes] = await Promise.all([
        fetch(`/api/progress/${studentId}`).then(r => r.json()),
        fetch(`/api/bookmarks/${studentId}`).then(r => r.json())
      ]);
      setProgress(progRes);
      setBookmarks(bookRes);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogin = async (roll: string, section: string) => {
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rollNumber: roll, section })
      });
      const data = await res.json();
      setUser(data);
      fetchUserData(data.id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setActiveTopic(null);
  };

  const toggleBookmark = async (topicId: string) => {
    try {
      const res = await fetch('/api/bookmarks/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: user.id, topicId })
      });
      const { bookmarked } = await res.json();
      setBookmarks(prev => bookmarked ? [...prev, topicId] : prev.filter(id => id !== topicId));
    } catch (err) {
      console.error(err);
    }
  };

  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-40 w-80 dual-shade-bg text-white transition-transform duration-300 md:translate-x-0 md:static border-r border-white/5",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-full flex flex-col">
          <div className="p-8 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white/10 p-2 rounded-xl backdrop-blur-md">
                <GraduationCap className="w-8 h-8 text-blue-400" />
              </div>
              <span className="font-bold text-2xl tracking-tight">EngMath</span>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="md:hidden p-2 hover:bg-white/10 rounded-xl transition-colors">
              <X className="w-6 h-6 text-white/70" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto p-6 space-y-2">
            <button 
              onClick={() => { setActiveTopic(null); setSidebarOpen(false); }}
              className={cn(
                "w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-200",
                !activeTopic ? "bg-white/10 text-white shadow-lg shadow-black/20 font-bold" : "text-white/50 hover:text-white hover:bg-white/5"
              )}
            >
              <LayoutDashboard className="w-5 h-5" /> Dashboard
            </button>
            
            <div className="pt-8 pb-4 px-5 text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Syllabus</div>
            {SYLLABUS.map(unit => (
              <div key={unit.id} className="space-y-2 mb-6">
                <div className="px-5 py-2 text-xs font-bold text-blue-400/80 uppercase tracking-wider">{unit.title}</div>
                <div className="space-y-1">
                  {unit.topics.map(topic => (
                    <button
                      key={topic.id}
                      onClick={() => { setActiveTopic(topic); setSidebarOpen(false); }}
                      className={cn(
                        "w-full text-left px-5 py-3 text-sm rounded-xl transition-all duration-200 flex items-center justify-between group",
                        activeTopic?.id === topic.id ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20 font-medium" : "text-white/40 hover:text-white hover:bg-white/5"
                      )}
                    >
                      <span className="truncate pr-2">{topic.title}</span>
                      {progress.find(p => p.topic_id === topic.id)?.completed && (
                        <CheckCircle className="w-3 h-3 text-green-400 shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </nav>

          <div className="p-6 border-t border-white/5">
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-white/40 hover:bg-red-500/10 hover:text-red-400 transition-all duration-200"
            >
              <LogOut className="w-5 h-5" /> Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-4 md:p-8">
          <div className="md:hidden flex items-center justify-between mb-8">
            <button onClick={() => setSidebarOpen(true)} className="p-2 bg-white rounded-xl shadow-sm border border-slate-100">
              <Menu className="w-6 h-6 text-slate-600" />
            </button>
            <div className="flex items-center gap-2 text-blue-600">
              <GraduationCap className="w-6 h-6" />
              <span className="font-bold">EngMath</span>
            </div>
            <div className="w-10" /> {/* Spacer */}
          </div>

          <AnimatePresence mode="wait">
            {!activeTopic ? (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Dashboard 
                  user={user} 
                  progress={progress} 
                  onSelectTopic={setActiveTopic} 
                />
              </motion.div>
            ) : (
              <motion.div
                key="topic"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <TopicPage 
                  topic={activeTopic} 
                  user={user} 
                  onBack={() => setActiveTopic(null)}
                  onToggleBookmark={toggleBookmark}
                  isBookmarked={bookmarks.includes(activeTopic.id)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

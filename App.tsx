
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { 
  BookOpen, 
  Briefcase, 
  Youtube, 
  Calendar, 
  BrainCircuit, 
  TrendingUp, 
  Search, 
  Upload, 
  Loader2, 
  ChevronRight, 
  Bell, 
  Menu, 
  X, 
  Plus, 
  RefreshCw,
  Play,
  Clock,
  ExternalLink,
  History,
  Trash2,
  FileText,
  Award,
  Zap,
  Globe,
  Filter,
  CheckCircle2,
  Target,
  ArrowUpRight,
  Lightbulb,
  PlayCircle,
  MessageSquare,
  Send,
  Sparkles,
  Bot,
  Trophy,
  Medal,
  Star,
  Users,
  LogOut,
  User as UserIcon,
  Mail,
  Lock,
  ArrowRight
} from 'lucide-react';
import { JobNotification, VideoLesson, QuizQuestion, StudyPlan, UserProgress, User } from './types';
import { JobBoard } from './components/JobBoard';
import { QuizEngine } from './components/QuizEngine';
import { ScheduleView } from './components/ScheduleView';
import { getJobAlerts, generateQuizFromPDF, generateStudyPlan } from './services/geminiService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { GoogleGenAI } from "@google/genai";

const App: React.FC = () => {
  // Auth State
  const [user, setUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'landing'>('landing');
  const [authLoading, setAuthLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const [activeTab, setActiveTab] = useState<'dashboard' | 'jobs' | 'material' | 'videos' | 'schedule'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [jobs, setJobs] = useState<JobNotification[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<any | null>(null);
  const [activeVideoCategory, setActiveVideoCategory] = useState('All Lectures');
  const [videoSearchQuery, setVideoSearchQuery] = useState('');
  const [lastUpdated, setLastUpdated] = useState<string>('Initializing...');
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  
  // Chatbot State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'ai', text: string }[]>([
    { role: 'ai', text: 'Hello! I am your AI Career Counselor. How can I help you with your government job preparation today?' }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatSessionRef = useRef<any>(null);

  // AI Test Generation State
  const [quizFile, setQuizFile] = useState<File | null>(null);
  const [quizFileBase64, setQuizFileBase64] = useState<string | null>(null);
  const [quizConfig, setQuizConfig] = useState({ numQuestions: 10, duration: 15 });
  const [showQuizConfig, setShowQuizConfig] = useState(false);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [activeQuiz, setActiveQuiz] = useState<QuizQuestion[] | null>(null);
  const [quizHistory, setQuizHistory] = useState<UserProgress['quizHistory']>([]);

  // Study Plan State
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [studyPlan, setStudyPlan] = useState<StudyPlan[] | null>(null);
  const [planParams, setPlanParams] = useState({ role: 'UPSC Civil Services', duration: 4 });

  const videoLessons = [
    { id: 'm1', title: 'Percentage Masterclass for SSC & Banking', youtubeId: 'XoM8jV9A0M8', category: 'Mathematics', duration: '45:20' },
    { id: 'm2', title: 'Number System: Full Concept & Tricks', youtubeId: '5-O-vA-19cM', category: 'Mathematics', duration: '52:10' },
    { id: 'm3', title: 'Data Interpretation: Bar & Pie Charts', youtubeId: 'X7-k9p6Wp5E', category: 'Mathematics', duration: '38:45' },
    { id: 'r1', title: 'Syllogism: No Paper No Pen Technique', youtubeId: '9W9qX_yT8qY', category: 'Reasoning', duration: '28:40' },
    { id: 'r2', title: 'Seating Arrangement for Bank Exams', youtubeId: '0Xn_6S4N1pE', category: 'Reasoning', duration: '41:15' },
    { id: 'r3', title: 'Coding Decoding: Latest Exam Patterns', youtubeId: 'v8U2iW8u8kM', category: 'Reasoning', duration: '34:25' },
    { id: 'g1', title: 'Modern Indian History: Comprehensive One-Shot', youtubeId: '2FhV8u_p9pE', category: 'General Knowledge', duration: '1:45:12' },
    { id: 'g2', title: 'Indian Constitution: All Articles Explained', youtubeId: 'v8U2iW8u8kM', category: 'General Knowledge', duration: '1:12:05' },
    { id: 'g3', title: 'Physical Geography of India: Mountains & Rivers', youtubeId: 'R9u-fL8xW0M', category: 'General Knowledge', duration: '55:30' },
    { id: 'e1', title: 'English Grammar: 120 Rules in One Video', youtubeId: 'xP8k2V_v10E', category: 'English', duration: '2:35:50' },
    { id: 'e2', title: 'Vocabulary building for Competitive Exams', youtubeId: 'T8XG40I_C0E', category: 'English', duration: '42:10' },
    { id: 'c1', title: 'Monthly Current Affairs: Full Roundup', youtubeId: '6T8XG40I_C0E', category: 'Current Affairs', duration: '1:10:20' },
    { id: 'c2', title: 'Daily News Analysis: The Hindu & Indian Express', youtubeId: 'R7u-fL8xW0M', category: 'Current Affairs', duration: '48:15' }
  ];

  const mockGlobalUsers = [
    { name: 'Aditya S.', accuracy: 98, tests: 45, points: 4500, avatar: 'AS', isUser: false },
    { name: 'Priya M.', accuracy: 95, tests: 38, points: 3800, avatar: 'PM', isUser: false },
    { name: 'Rahul K.', accuracy: 92, tests: 52, points: 5200, avatar: 'RK', isUser: false },
    { name: 'Sneha V.', accuracy: 89, tests: 29, points: 2900, avatar: 'SV', isUser: false },
    { name: 'Amit J.', accuracy: 87, tests: 60, points: 6000, avatar: 'AJ', isUser: false },
    { name: 'Vikram R.', accuracy: 85, tests: 15, points: 1500, avatar: 'VR', isUser: false },
    { name: 'Kavita D.', accuracy: 82, tests: 22, points: 2200, avatar: 'KD', isUser: false },
  ];

  // Auth Effects & Handlers
  useEffect(() => {
    const storedUser = localStorage.getItem('govpath_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setTimeout(() => {
      const newUser: User = {
        id: 'u123',
        name: email.split('@')[0].toUpperCase(),
        email: email,
        avatar: email.substring(0, 2).toUpperCase()
      };
      setUser(newUser);
      localStorage.setItem('govpath_user', JSON.stringify(newUser));
      setAuthLoading(false);
      triggerToast('Welcome back, Aspirant!');
    }, 1200);
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setTimeout(() => {
      const newUser: User = {
        id: 'u' + Date.now(),
        name: name,
        email: email,
        avatar: name.substring(0, 2).toUpperCase()
      };
      setUser(newUser);
      localStorage.setItem('govpath_user', JSON.stringify(newUser));
      setAuthLoading(false);
      triggerToast('Account created successfully!');
    }, 1200);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('govpath_user');
    setAuthMode('landing');
    triggerToast('Logged out successfully.');
  };

  const userStats = useMemo(() => {
    if (quizHistory.length === 0) return { avgAccuracy: 0, totalTests: 0, points: 0, rank: 10452, tier: 'Novice' };
    const avgAccuracy = Math.round(quizHistory.reduce((acc, q) => acc + (q.score/q.total)*100, 0) / quizHistory.length);
    const totalTests = quizHistory.length;
    const points = quizHistory.reduce((acc, q) => acc + q.score * 100, 0);
    const baseRank = 10000;
    const rankImprovement = (avgAccuracy * 50) + (totalTests * 20);
    const simulatedRank = Math.max(1, baseRank - rankImprovement);
    let tier = 'Novice';
    if (simulatedRank < 100) tier = 'Grandmaster';
    else if (simulatedRank < 500) tier = 'Elite';
    else if (simulatedRank < 2000) tier = 'Pro';
    else if (simulatedRank < 5000) tier = 'Expert';
    return { avgAccuracy, totalTests, points, rank: simulatedRank, tier };
  }, [quizHistory]);

  const leaderboard = useMemo(() => {
    const userEntry = { 
      name: user?.name || 'You', 
      accuracy: userStats.avgAccuracy, 
      tests: userStats.totalTests, 
      points: userStats.points, 
      avatar: user?.avatar || 'YOU',
      isUser: true 
    };
    return [...mockGlobalUsers, userEntry].sort((a, b) => b.points - a.points);
  }, [userStats, user]);

  const triggerToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  }, []);

  useEffect(() => {
    if (!user) return;
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    chatSessionRef.current = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: "You are the GovPath Academy AI Career Counselor. Your goal is to help students prepare for Indian government exams (UPSC, SSC, Banking, Railways, Defense). You provide study tips, exam pattern information, and motivation. You are aware that GovPath provides: 1. Real-time Job Notifications, 2. AI-powered Mock tests from PDFs, 3. Curated video lessons, 4. Personalized study plans. Be encouraging, professional, and concise. Format lists with bullets."
      }
    });
  }, [user]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isTyping]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!chatInput.trim() || isTyping) return;
    const userMsg = chatInput;
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsTyping(true);
    try {
      const result = await chatSessionRef.current.sendMessageStream({ message: userMsg });
      let fullResponse = '';
      setChatMessages(prev => [...prev, { role: 'ai', text: '' }]);
      for await (const chunk of result) {
        fullResponse += chunk.text;
        setChatMessages(prev => {
          const updated = [...prev];
          updated[updated.length - 1].text = fullResponse;
          return updated;
        });
      }
    } catch (err) {
      console.error(err);
      setChatMessages(prev => [...prev, { role: 'ai', text: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  const relatedVideos = useMemo(() => {
    if (!selectedVideo) return [];
    return videoLessons
      .filter(v => v.category === selectedVideo.category && v.id !== selectedVideo.id)
      .concat(videoLessons.filter(v => v.category !== selectedVideo.category))
      .slice(0, 4);
  }, [selectedVideo]);

  const analytics = useMemo(() => {
    const stats: Record<string, { total: number, score: number, count: number }> = {};
    quizHistory.forEach(h => {
      const cat = h.category.toLowerCase().includes('math') ? 'Mathematics' :
                  h.category.toLowerCase().includes('reason') ? 'Reasoning' :
                  h.category.toLowerCase().includes('history') || h.category.toLowerCase().includes('gk') ? 'General Knowledge' :
                  'General';
      if (!stats[cat]) stats[cat] = { total: 0, score: 0, count: 0 };
      stats[cat].total += h.total;
      stats[cat].score += h.score;
      stats[cat].count += 1;
    });
    const categories = Object.keys(stats).map(name => ({
      name,
      accuracy: Math.round((stats[name].score / stats[name].total) * 100),
      count: stats[name].count
    }));
    const recommendations = categories
      .filter(c => c.accuracy < 65)
      .map(c => videoLessons.find(v => v.category === c.name))
      .filter(Boolean);
    return { categories, recommendations };
  }, [quizHistory]);

  const fetchJobs = useCallback(async (isRefresh = false) => {
    setLoadingJobs(true);
    try {
      const data = await getJobAlerts();
      setJobs(data);
      const now = new Date();
      setLastUpdated(`Last sync: ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`);
      if (isRefresh) triggerToast(`Database Updated! ${data.length} latest vacancies detected.`);
    } catch (err) {
      console.error("Failed to fetch jobs", err);
      setLastUpdated("Sync failed. Check connection.");
    } finally {
      setLoadingJobs(false);
    }
  }, [triggerToast]);

  useEffect(() => {
    if (!user) return;
    fetchJobs();
    const saved = localStorage.getItem('quiz_history');
    if (saved) setQuizHistory(JSON.parse(saved));
  }, [fetchJobs, user]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setQuizFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      setQuizFileBase64(base64);
      setShowQuizConfig(true);
    };
    reader.readAsDataURL(file);
  };

  const handleStartQuiz = async () => {
    if (!quizFile || !quizFileBase64) return;
    setShowQuizConfig(false);
    setIsGeneratingQuiz(true);
    try {
      const questions = await generateQuizFromPDF(quizFileBase64, quizFile.type, quizConfig.numQuestions);
      setActiveQuiz(questions);
    } catch (err) {
      console.error(err);
      triggerToast("Failed to generate quiz. Please try again.");
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const onQuizFinish = (score: number, total: number, timeTaken: string) => {
    const newEntry = {
      date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      score,
      total,
      category: quizFile?.name || 'AI Mock Test',
      timeTaken // Store the time taken
    };
    const updated = [newEntry, ...quizHistory].slice(0, 20);
    setQuizHistory(updated);
    localStorage.setItem('quiz_history', JSON.stringify(updated));
    triggerToast(`Test completed in ${timeTaken}! Ranking updated.`);
  };

  const handleGeneratePlan = async () => {
    setIsGeneratingPlan(true);
    try {
      const plan = await generateStudyPlan(planParams.role, planParams.duration);
      setStudyPlan(plan);
      setActiveTab('schedule');
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  // Auth View Component
  if (!user) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center justify-center p-6 relative overflow-hidden">
        {/* Background blobs - Simplified for performance */}
        <div className="absolute top-0 -left-20 w-96 h-96 bg-blue-50 rounded-full opacity-30"></div>
        <div className="absolute bottom-0 -right-20 w-96 h-96 bg-indigo-50 rounded-full opacity-30"></div>

        {authMode === 'landing' ? (
          <div className="max-w-4xl w-full text-center space-y-12 relative z-10 animate-in fade-in zoom-in duration-700">
            <div className="flex flex-col items-center">
              <div className="w-20 h-20 bg-blue-600 rounded-[2rem] flex items-center justify-center mb-8 shadow-2xl shadow-blue-200">
                <BrainCircuit className="text-white w-10 h-10" />
              </div>
              <h1 className="text-6xl font-black text-slate-900 tracking-tighter mb-4 leading-none">
                GovPath <span className="text-blue-600">Academy.</span>
              </h1>
              <p className="text-xl text-slate-500 font-medium max-w-2xl mx-auto leading-relaxed">
                The AI-powered destination for serious government job aspirants. 
                Experience intelligent learning, real-time alerts, and global rankings.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
              {[
                { icon: Zap, text: 'Real-time Job Alerts' },
                { icon: Sparkles, text: 'AI Mock Test Lab' },
                { icon: Trophy, text: 'Global Merit System' },
              ].map((feature, i) => (
                <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0">
                    <feature.icon className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-slate-700 text-sm">{feature.text}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
              <button 
                onClick={() => setAuthMode('signup')}
                className="px-10 py-5 bg-blue-600 text-white rounded-3xl font-black text-sm uppercase tracking-widest shadow-2xl shadow-blue-200 hover:bg-blue-700 transition-all flex items-center gap-3"
              >
                Start Journey <ArrowRight className="w-5 h-5" />
              </button>
              <button 
                onClick={() => setAuthMode('login')}
                className="px-10 py-5 bg-white text-slate-900 border border-slate-200 rounded-3xl font-black text-sm uppercase tracking-widest hover:bg-slate-50 transition-all"
              >
                Log In
              </button>
            </div>
            
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">
              Trusted by 10,000+ Aspirants across India
            </p>
          </div>
        ) : (
          <div className="w-full max-w-md bg-white p-10 rounded-[3rem] shadow-2xl shadow-slate-200 border border-slate-100 relative z-10 animate-in slide-in-from-bottom-10 duration-500">
            <button 
              onClick={() => setAuthMode('landing')}
              className="absolute top-8 left-8 text-slate-400 hover:text-slate-600"
            >
              <ChevronRight className="w-6 h-6 rotate-180" />
            </button>

            <div className="text-center mb-10">
              <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">
                {authMode === 'login' ? 'Welcome Back' : 'Join Academy'}
              </h2>
              <p className="text-slate-500 font-medium text-sm mt-2">
                {authMode === 'login' ? 'Access your personal study center' : 'Create your competitive profile'}
              </p>
            </div>

            <form onSubmit={authMode === 'login' ? handleLogin : handleSignup} className="space-y-4">
              {authMode === 'signup' && (
                <div className="relative">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Full Name" 
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none font-bold text-slate-800 transition-all"
                  />
                </div>
              )}
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input 
                  type="email" 
                  placeholder="Email Address" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none font-bold text-slate-800 transition-all"
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input 
                  type="password" 
                  placeholder="Password" 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none font-bold text-slate-800 transition-all"
                />
              </div>

              <button 
                type="submit"
                disabled={authLoading}
                className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {authLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : (authMode === 'login' ? 'Sign In' : 'Create Account')}
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-sm font-bold text-slate-400">
                {authMode === 'login' ? "Don't have an account?" : "Already a member?"}
                <button 
                  onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
                  className="ml-2 text-blue-600 hover:underline"
                >
                  {authMode === 'login' ? 'Sign Up' : 'Log In'}
                </button>
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#f8fafc]">
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[200] animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="bg-slate-900 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-700">
            <Zap className="w-4 h-4 text-yellow-400" />
            <span className="text-sm font-black uppercase tracking-tight">{toastMsg}</span>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-slate-900 transition-all duration-300 flex flex-col fixed h-full z-50`}>
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/20">
            <BrainCircuit className="text-white w-6 h-6" />
          </div>
          {isSidebarOpen && <span className="text-white font-black text-xl tracking-tight">GovPath</span>}
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
            { id: 'jobs', label: 'Job Alerts', icon: Briefcase },
            { id: 'material', label: 'AI Study Center', icon: BookOpen },
            { id: 'videos', label: 'Video Lessons', icon: Youtube },
            { id: 'schedule', label: 'Study Plan', icon: Calendar },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${
                activeTab === item.id 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {isSidebarOpen && <span className="font-medium">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 mt-auto space-y-2">
          <div className={`flex items-center gap-3 p-3 rounded-xl bg-slate-800/50 border border-slate-700/50 ${!isSidebarOpen && 'justify-center'}`}>
            <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center font-black text-white text-xs shrink-0">
              {user.avatar}
            </div>
            {isSidebarOpen && (
              <div className="min-w-0">
                <p className="text-[10px] font-black text-slate-300 truncate uppercase tracking-tighter">{user.name}</p>
                <p className="text-[8px] font-bold text-slate-500 truncate">{user.email}</p>
              </div>
            )}
          </div>
          <button 
            onClick={handleLogout}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-500 transition-all ${!isSidebarOpen && 'justify-center'}`}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {isSidebarOpen && <span className="font-medium">Sign Out</span>}
          </button>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="w-full flex items-center justify-center p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
          >
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-20'} p-8 pb-24 md:pb-8`}>
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-800">
              {activeTab === 'dashboard' && `Welcome back, ${user.name.split(' ')[0]}!`}
              {activeTab === 'jobs' && 'Govt Job Notifications'}
              {activeTab === 'material' && 'AI Learning Studio'}
              {activeTab === 'videos' && 'Curated Video Lectures'}
              {activeTab === 'schedule' && 'Your Prep Schedule'}
            </h1>
            <p className="text-slate-500 font-medium">Real-time updates & professional guidance.</p>
          </div>
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl border border-slate-200 shadow-sm">
               <Trophy className="w-4 h-4 text-yellow-500" />
               <span className="text-xs font-black text-slate-800 uppercase">RANK #{userStats.rank}</span>
            </div>
            <div className="relative flex-1 md:flex-none">
              <input 
                type="text" 
                placeholder="Global search..." 
                className="pl-10 pr-4 py-3 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none bg-white w-full md:w-48 text-xs font-medium"
              />
              <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            </div>
          </div>
        </header>

        {activeTab === 'dashboard' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
               <div className="lg:col-span-2 space-y-8">
                  <div className="bg-gradient-to-br from-blue-600 to-indigo-800 p-8 rounded-[2.5rem] shadow-xl text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2"></div>
                    <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                       <div className="w-24 h-24 bg-white/10 rounded-3xl flex items-center justify-center border border-white/20 shadow-xl">
                          <Trophy className="w-12 h-12 text-yellow-300" />
                       </div>
                       <div className="flex-1 text-center md:text-left">
                          <h2 className="text-2xl font-black mb-1 uppercase tracking-tight">GLOBAL STANDING: #{userStats.rank}</h2>
                          <p className="text-blue-100 font-medium mb-4">You are in the <span className="text-white font-black">Top {Math.max(1, Math.round((userStats.rank / 10000) * 100))}%</span> of aspirants nationwide.</p>
                          <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                             <div className="px-4 py-2 bg-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest border border-white/10 flex items-center gap-2">
                                <Medal className="w-3.5 h-3.5" /> {userStats.tier} Tier
                             </div>
                             <div className="px-4 py-2 bg-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest border border-white/10 flex items-center gap-2">
                                <Star className="w-3.5 h-3.5" /> {userStats.points} Points
                             </div>
                          </div>
                       </div>
                       <button 
                         onClick={() => setActiveTab('material')}
                         className="px-8 py-4 bg-white text-blue-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-50 transition-all flex items-center gap-2 shadow-xl"
                       >
                         IMPROVE RANK <ArrowUpRight className="w-4 h-4" />
                       </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                      <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-2">Tests Taken</p>
                      <p className="text-4xl font-black text-slate-800">{userStats.totalTests}</p>
                    </div>
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                      <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-2">Avg. Accuracy</p>
                      <p className="text-4xl font-black text-slate-800">{userStats.avgAccuracy}%</p>
                      <div className="mt-4 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 transition-all duration-1000" style={{ width: `${userStats.avgAccuracy}%` }}></div>
                      </div>
                    </div>
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                      <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-2">Weak Area</p>
                      <p className="text-lg font-black text-red-500 truncate mt-1">
                        {analytics.categories.sort((a,b) => a.accuracy - b.accuracy)[0]?.name || 'No Data'}
                      </p>
                    </div>
                    <div className="bg-slate-900 p-6 rounded-3xl shadow-xl shadow-slate-200">
                      <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Status</p>
                      <p className="text-lg font-black text-blue-400 uppercase tracking-tighter mt-1">{userStats.tier}</p>
                    </div>
                  </div>

                  {/* Subject Mastery Graph */}
                  <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
                    <h3 className="text-xl font-black text-slate-800 mb-8">Subject-wise Mastery</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {analytics.categories.length > 0 ? analytics.categories.map(cat => (
                        <div key={cat.name} className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                          <div className="flex justify-between items-center mb-3">
                            <span className="text-[10px] font-black text-slate-500 uppercase">{cat.name}</span>
                            <span className="text-[10px] font-black text-blue-600">{cat.accuracy}%</span>
                          </div>
                          <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                             <div className="h-full bg-blue-600" style={{ width: `${cat.accuracy}%` }}></div>
                          </div>
                        </div>
                      )) : (
                        <div className="col-span-full py-12 text-center text-slate-400 font-medium">Take tests to unlock insights.</div>
                      )}
                    </div>
                  </div>
               </div>

               <div className="space-y-8">
                  {/* Recent History / Leaderboard Widget */}
                  <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
                     <div className="flex items-center gap-3 mb-8">
                        <History className="w-6 h-6 text-blue-600" />
                        <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Recent Sessions</h3>
                     </div>
                     <div className="space-y-4">
                        {quizHistory.length > 0 ? quizHistory.slice(0, 5).map((h, idx) => (
                           <div key={idx} className="flex items-center gap-4 p-4 rounded-3xl bg-slate-50 hover:bg-slate-100 transition-all border border-slate-100">
                              <div className="w-10 h-10 rounded-2xl bg-white border border-slate-100 flex items-center justify-center font-black text-xs text-blue-600 shrink-0 shadow-sm">
                                 {h.score}/{h.total}
                              </div>
                              <div className="flex-1 min-w-0">
                                 <p className="text-xs font-black truncate text-slate-800 uppercase tracking-tighter">{h.category}</p>
                                 <div className="flex items-center gap-2 mt-0.5">
                                   <Clock className="w-2.5 h-2.5 text-slate-400" />
                                   <p className="text-[9px] font-bold text-slate-400 uppercase">{h.timeTaken}</p>
                                 </div>
                              </div>
                              <div className="text-right">
                                 <p className="text-[10px] font-black text-blue-600">{Math.round((h.score/h.total)*100)}%</p>
                                 <p className="text-[8px] font-black uppercase text-slate-300">Accuracy</p>
                              </div>
                           </div>
                        )) : (
                          <div className="py-8 text-center text-slate-400 font-medium text-xs">No sessions recorded yet.</div>
                        )}
                     </div>
                  </div>

                  <div className="bg-blue-50 p-8 rounded-[2.5rem] border border-blue-100">
                    <div className="flex items-center gap-3 mb-6">
                      <Target className="w-6 h-6 text-blue-600" />
                      <h3 className="text-xl font-black text-slate-800">Daily Task</h3>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center gap-4 bg-white p-4 rounded-2xl shadow-sm">
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${userStats.totalTests > 0 ? 'bg-green-500 border-green-500' : 'border-slate-200'}`}>
                          {userStats.totalTests > 0 && <CheckCircle2 className="w-4 h-4 text-white" />}
                        </div>
                        <p className="text-xs font-bold text-slate-700">Complete 1 Mock Test</p>
                      </div>
                    </div>
                  </div>
               </div>
            </div>
          </div>
        )}

        {/* Existing Tab Conditionals... */}
        {activeTab === 'jobs' && <div className="max-w-5xl mx-auto space-y-6"><JobBoard jobs={jobs} loading={loadingJobs} /></div>}
        {activeTab === 'material' && (
          <div className="max-w-5xl mx-auto space-y-12">
            {!activeQuiz ? (
               <div className="space-y-8">
                 {!showQuizConfig ? (
                   <div className="bg-white p-12 rounded-[3rem] border-2 border-dashed border-slate-200 text-center flex flex-col items-center shadow-sm">
                      <div className="w-24 h-24 bg-blue-50 rounded-[2rem] flex items-center justify-center text-blue-600 mb-8 shadow-inner">
                        <Upload className="w-12 h-12" />
                      </div>
                      <h3 className="text-3xl font-black text-slate-800 mb-4 tracking-tighter uppercase">AI Test Lab</h3>
                      <p className="text-slate-500 max-w-md mx-auto mb-10 text-lg leading-relaxed font-medium">Upload PDF material and generate a professional mock test.</p>
                      <input type="file" onChange={handleFileUpload} className="hidden" id="pdf-upload" />
                      <label htmlFor="pdf-upload" className="cursor-pointer px-8 py-5 bg-blue-600 text-white rounded-3xl font-black hover:bg-blue-700 transition-all flex items-center gap-3">
                        {isGeneratingQuiz ? <Loader2 className="w-6 h-6 animate-spin" /> : <Plus className="w-6 h-6" />}
                        {isGeneratingQuiz ? 'Processing...' : 'SELECT PDF'}
                      </label>
                   </div>
                 ) : (
                   <div className="bg-white p-12 rounded-[3rem] shadow-xl border border-slate-100 animate-in zoom-in-95 duration-500">
                      <div className="text-center mb-10">
                        <div className="w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center text-white mx-auto mb-6 shadow-xl shadow-blue-200">
                          <Target className="w-10 h-10" />
                        </div>
                        <h3 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">Configure Your Test</h3>
                        <p className="text-slate-500 font-medium">Set your preferences for <span className="text-blue-600 font-bold">{quizFile?.name}</span></p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                        <div className="space-y-4">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Number of Questions</label>
                          <div className="flex items-center gap-4">
                            <input 
                              type="range" 
                              min="5" 
                              max="30" 
                              step="5"
                              value={quizConfig.numQuestions}
                              onChange={(e) => setQuizConfig({...quizConfig, numQuestions: parseInt(e.target.value)})}
                              className="flex-1 h-2 bg-slate-100 rounded-full appearance-none cursor-pointer accent-blue-600"
                            />
                            <span className="w-12 text-center font-black text-blue-600 bg-blue-50 py-2 rounded-xl border border-blue-100">{quizConfig.numQuestions}</span>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Duration (Minutes)</label>
                          <div className="flex items-center gap-4">
                            <input 
                              type="range" 
                              min="5" 
                              max="60" 
                              step="5"
                              value={quizConfig.duration}
                              onChange={(e) => setQuizConfig({...quizConfig, duration: parseInt(e.target.value)})}
                              className="flex-1 h-2 bg-slate-100 rounded-full appearance-none cursor-pointer accent-blue-600"
                            />
                            <span className="w-12 text-center font-black text-blue-600 bg-blue-50 py-2 rounded-xl border border-blue-100">{quizConfig.duration}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-4">
                        <button 
                          onClick={() => setShowQuizConfig(false)}
                          className="flex-1 py-5 bg-slate-100 text-slate-600 font-black rounded-3xl hover:bg-slate-200 transition-all uppercase tracking-widest text-sm"
                        >
                          Cancel
                        </button>
                        <button 
                          onClick={handleStartQuiz}
                          className="flex-[2] py-5 bg-blue-600 text-white font-black rounded-3xl shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-sm"
                        >
                          Generate & Start <ArrowRight className="w-5 h-5" />
                        </button>
                      </div>
                   </div>
                 )}
               </div>
            ) : (
              <QuizEngine 
                questions={activeQuiz} 
                durationMinutes={quizConfig.duration}
                onFinish={onQuizFinish} 
                onReset={() => { setActiveQuiz(null); setQuizFile(null); setQuizFileBase64(null); }} 
              />
            )}
          </div>
        )}
        {activeTab === 'videos' && (
          <div className="max-w-5xl mx-auto">
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {videoLessons.map(v => (
                   <div key={v.id} onClick={() => setSelectedVideo(v)} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl cursor-pointer group">
                      <div className="aspect-video relative overflow-hidden">
                        <img src={`https://img.youtube.com/vi/${v.youtubeId}/maxresdefault.jpg`} className="w-full h-full object-cover group-hover:scale-105 transition-transform" alt={v.title} />
                        <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><Play className="text-white w-12 h-12" /></div>
                      </div>
                      <div className="p-4">
                        <span className="text-[10px] font-black px-2 py-1 bg-blue-50 text-blue-600 rounded uppercase">{v.category}</span>
                        <h4 className="font-bold text-slate-800 mt-2 line-clamp-2">{v.title}</h4>
                      </div>
                   </div>
                ))}
             </div>
          </div>
        )}
        {activeTab === 'schedule' && (
          <div className="max-w-5xl mx-auto space-y-8">
            {!studyPlan ? (
              <div className="bg-white p-12 rounded-[3rem] shadow-sm border border-slate-100 text-center">
                <Calendar className="w-16 h-16 text-blue-600 mx-auto mb-6" />
                <h3 className="text-2xl font-black text-slate-800 mb-4">Study Plan Blueprint</h3>
                <button onClick={handleGeneratePlan} className="px-10 py-4 bg-blue-600 text-white font-black rounded-2xl hover:bg-blue-700 transition-all flex items-center gap-2 mx-auto uppercase text-xs tracking-widest">
                   {isGeneratingPlan ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                   Generate Roadmap
                </button>
              </div>
            ) : <ScheduleView plans={studyPlan} />}
          </div>
        )}
      </main>

      {/* Floating Chatbot FAB */}
      <div className="fixed bottom-24 md:bottom-8 right-8 z-[60]">
        {!isChatOpen ? (
          <button onClick={() => setIsChatOpen(true)} className="w-16 h-16 bg-blue-600 text-white rounded-full shadow-[0_20px_50px_rgba(37,99,235,0.4)] flex items-center justify-center hover:scale-110 active:scale-95 transition-all"><MessageSquare className="w-7 h-7" /></button>
        ) : (
          <div className="w-[380px] h-[600px] bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 flex flex-col overflow-hidden animate-in slide-in-from-bottom-10 duration-500">
            <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-3"><Bot className="w-6 h-6" /> <h3 className="font-black text-sm uppercase">AI Counselor</h3></div>
              <button onClick={() => setIsChatOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50">
              {chatMessages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-4 rounded-3xl text-sm ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-white text-slate-800 border border-slate-100 shadow-sm'}`}>{msg.text}</div>
                </div>
              ))}
              {isTyping && <div className="text-[10px] font-black text-blue-500 animate-pulse uppercase px-4">Counselor is typing...</div>}
              <div ref={chatEndRef} />
            </div>
            <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-slate-100 flex gap-2">
              <input type="text" value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Ask anything..." className="flex-1 bg-slate-50 border-none rounded-xl text-sm px-4 focus:ring-2 focus:ring-blue-500" />
              <button type="submit" className="p-2 bg-blue-600 text-white rounded-xl"><Send className="w-4 h-4" /></button>
            </form>
          </div>
        )}
      </div>

      {selectedVideo && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/95 p-4 animate-in fade-in duration-300">
           <div className="bg-white rounded-[3rem] w-full max-w-6xl overflow-hidden shadow-2xl relative border border-white/20">
              <button onClick={() => setSelectedVideo(null)} className="absolute top-6 right-6 z-10 p-3 bg-slate-100/80 hover:bg-red-500 hover:text-white rounded-2xl"><X className="w-6 h-6" /></button>
              <div className="grid grid-cols-1 lg:grid-cols-4">
                 <div className="lg:col-span-3">
                    <div className="aspect-video bg-black"><iframe width="100%" height="100%" src={`https://www.youtube.com/embed/${selectedVideo.youtubeId}?autoplay=1`} frameBorder="0" allowFullScreen title={selectedVideo.title}></iframe></div>
                    <div className="p-10"><h2 className="text-3xl font-black text-slate-800 leading-tight mb-6">{selectedVideo.title}</h2></div>
                 </div>
                 <div className="bg-slate-50/50 p-8 border-l border-slate-100 overflow-y-auto max-h-[600px]">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-6">UP NEXT</h3>
                    <div className="space-y-6">
                       {relatedVideos.map(v => (
                          <div key={v.id} onClick={() => setSelectedVideo(v)} className="flex gap-4 group cursor-pointer">
                             <div className="w-24 h-16 rounded-xl bg-slate-200 shrink-0 overflow-hidden"><img src={`https://img.youtube.com/vi/${v.youtubeId}/mqdefault.jpg`} className="w-full h-full object-cover" alt="" /></div>
                             <div className="min-w-0"><h4 className="text-[11px] font-black text-slate-800 line-clamp-2 leading-[1.3]">{v.title}</h4></div>
                          </div>
                       ))}
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* Persistent Mobile Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 px-4 py-3 flex justify-around md:hidden z-[100] shadow-2xl">
        {[
          { id: 'dashboard', icon: TrendingUp },
          { id: 'jobs', icon: Briefcase },
          { id: 'material', icon: BookOpen },
          { id: 'videos', icon: Youtube },
          { id: 'schedule', icon: Calendar },
        ].map((item) => (
          <button key={item.id} onClick={() => setActiveTab(item.id as any)} className={`p-3.5 rounded-2xl transition-all ${activeTab === item.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/10' : 'text-slate-400'}`}><item.icon className="w-6 h-6" /></button>
        ))}
      </nav>
    </div>
  );
};

export default App;

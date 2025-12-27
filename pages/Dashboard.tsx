
import React, { useRef, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { Note, NoteType } from '../types';
import { aiHelper } from '../lib/aiHelper';
import { useLanguage } from '../lib/LanguageContext';
import { useGamification } from '../lib/GamificationContext';

const DEMO_NOTES: Note[] = [{ id: '101', user_id: 'demo', title: 'Hoş Geldin Notu', body_html: '<div class="summary-box">Bu bir demo notudur. Uygulamayı denemen için oluşturuldu.</div>', type: NoteType.NORMAL, created_at: new Date().toISOString() }];

const MOTIVATION_QUOTES = [
  "Başarı, her gün tekrarlanan küçük çabaların toplamıdır.",
  "Gelecek, bugünden hazırlananlara aittir.",
  "Zorluklar, başarının değerini artıran süslerdir.",
  "En iyi öğrenme şekli, öğretmektir. Notlarını al ve tekrar et!",
  "Bir saatlik çalışma, bir günlük endişeden iyidir."
];

// Helper to determine style based on content/title
const getNoteStyle = (note: Note) => {
  const title = note.title.toLowerCase();
  
  if (title.includes('video') || title.includes('youtube')) {
    return {
      icon: 'fab fa-youtube',
      colorClass: 'text-red-500 bg-red-500/10 border-red-500/20',
      borderClass: 'border-l-4 border-l-red-500',
      badge: 'Video Özeti',
      badgeColor: 'bg-red-500/20 text-red-400'
    };
  } else if (title.includes('sınav') || title.includes('exam') || title.includes('hatalar') || title.includes('mistake')) {
    return {
      icon: 'fas fa-graduation-cap',
      colorClass: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
      borderClass: 'border-l-4 border-l-purple-500',
      badge: 'Sınav Sonucu',
      badgeColor: 'bg-purple-500/20 text-purple-400'
    };
  } else if (title.includes('analiz') || title.includes('pdf')) {
    return {
      icon: 'fas fa-file-pdf',
      colorClass: 'text-orange-500 bg-orange-500/10 border-orange-500/20',
      borderClass: 'border-l-4 border-l-orange-500',
      badge: 'PDF Analizi',
      badgeColor: 'bg-orange-500/20 text-orange-400'
    };
  } else {
    const isAi = note.type === NoteType.AI;
    return {
      icon: isAi ? 'fas fa-robot' : 'fas fa-sticky-note',
      colorClass: isAi ? 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20' : 'text-gray-400 bg-gray-500/10 border-gray-500/20',
      borderClass: isAi ? 'border-l-4 border-l-indigo-500' : 'border-l-4 border-l-gray-500',
      badge: isAi ? 'AI Notu' : 'Ders Notu',
      badgeColor: isAi ? 'bg-indigo-500/20 text-indigo-300' : 'bg-gray-700 text-gray-400'
    };
  }
};

const NoteRow: React.FC<{ note: Note, onClick: () => void, onShare: (e: React.MouseEvent) => void, onDelete: (e: React.MouseEvent) => void }> = ({ note, onClick, onShare, onDelete }) => {
  const style = getNoteStyle(note);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div onClick={onClick} className={`relative flex items-center justify-between p-5 bg-[#18181B] border border-[#27272A] rounded-xl mb-3 hover:bg-[#202025] transition-all cursor-pointer group shadow-lg hover:shadow-xl hover:-translate-y-0.5 z-10 ${style.borderClass}`}>
       <div className="flex items-center gap-5 flex-1 min-w-0">
         <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl shrink-0 ${style.colorClass} shadow-inner`}>
            <i className={style.icon}></i>
         </div>
         <div className="flex flex-col min-w-0 gap-1">
            <h4 className="text-gray-100 font-bold text-lg truncate group-hover:text-white transition-colors tracking-tight">{note.title}</h4>
            <div className="flex items-center gap-3 text-xs font-medium">
                <span className={`px-2 py-0.5 rounded text-[10px] uppercase tracking-wider font-bold ${style.badgeColor}`}>{style.badge}</span>
                <span className="text-gray-500 flex items-center gap-1"><i className="far fa-clock"></i> {new Date(note.created_at).toLocaleDateString()}</span>
            </div>
         </div>
       </div>
       
       {/* 3-Dot Menu */}
       <div className="relative ml-4 z-50" ref={menuRef} onClick={(e) => e.stopPropagation()}>
            <button onClick={(e) => { e.stopPropagation(); setMenuOpen(!menuOpen); }} className="w-10 h-10 rounded-full hover:bg-[#3F3F46] text-gray-500 hover:text-white flex items-center justify-center transition-colors">
                <i className="fas fa-ellipsis-h text-lg"></i>
            </button>
            {menuOpen && (
                <div className="absolute right-0 top-12 w-48 bg-[#18181B] border border-[#3F3F46] rounded-xl shadow-2xl z-[100] overflow-hidden animate-fade-in">
                    <button onClick={(e) => { e.stopPropagation(); setMenuOpen(false); onShare(e); }} className="w-full text-left px-4 py-3 text-sm text-gray-300 hover:bg-[#27272A] hover:text-white flex items-center gap-3 border-b border-[#27272A]">
                        <i className="fas fa-link text-blue-400"></i> Linki Kopyala
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); setMenuOpen(false); onDelete(e); }} className="w-full text-left px-4 py-3 text-sm text-red-400 hover:bg-[#27272A] hover:text-red-300 flex items-center gap-3">
                        <i className="fas fa-trash-alt"></i> Sil
                    </button>
                </div>
            )}
       </div>
    </div>
  );
};

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { addXp, level, nextLevelXp, xp } = useGamification();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loadingOverlay, setLoadingOverlay] = useState<{show: boolean, msg: string}>({ show: false, msg: '' });
  const [notes, setNotes] = useState<Note[]>([]);
  const [loadingNotes, setLoadingNotes] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [showNewNoteModal, setShowNewNoteModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'manual' | 'ai'>('manual');
  const [quote, setQuote] = useState(MOTIVATION_QUOTES[0]);
  const [weeklyActivity, setWeeklyActivity] = useState<number[]>(new Array(7).fill(0));
  
  // AI Form States
  const [aiTopic, setAiTopic] = useState('');
  const [aiGrade, setAiGrade] = useState('10');
  const [aiDetails, setAiDetails] = useState('');
  
  const [manualTitle, setManualTitle] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Feedback State
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackContent, setFeedbackContent] = useState('');

  // Helper to process logs into weekly data
  const processLogsToChart = (logs: any[]) => {
      const chartData = new Array(7).fill(0);
      const today = new Date();
      // Reset hours to match just date comparison if needed, but relative day index is safer
      
      logs.forEach((log: any) => {
          const logDate = new Date(log.created_at);
          // Check if log is within last 7 days
          const diffTime = Math.abs(today.getTime() - logDate.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
          
          if (diffDays <= 7) {
            // Convert Sunday(0)...Saturday(6) to Monday(0)...Sunday(6) mapping for visual consistency
            // Actually, simply mapping based on getDay() is enough if labels are static Mon-Sun
            const dayIndex = (logDate.getDay() + 6) % 7; 
            chartData[dayIndex] += (log.xp_amount || 0);
          }
      });
      setWeeklyActivity(chartData);
  };

  const fetchData = async (userId: string) => {
    setLoadingNotes(true);
    try {
        const { data: noteData } = await supabase.from('notes').select('*').eq('user_id', userId).order('created_at', { ascending: false });
        if (noteData) setNotes(noteData as Note[]);
        
        // Fetch Activity Logs (Supabase)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        
        const { data: logs } = await supabase.from('activity_logs')
          .select('created_at, xp_amount')
          .eq('user_id', userId)
          .gte('created_at', sevenDaysAgo.toISOString());
          
        if (logs) processLogsToChart(logs);
        
    } catch (e) { } finally { setLoadingNotes(false); }
  };

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) { 
          setUser(user); 
          await fetchData(user.id); 
      } else { 
          // GUEST / DEMO MODE
          setIsDemoMode(true); 
          
          // Load Notes
          const localNotes = JSON.parse(localStorage.getItem('guest_notes') || '[]');
          setNotes([...localNotes, ...DEMO_NOTES]); 
          setLoadingNotes(false); 
          
          // Load Activity Logs for Chart
          const guestLogs = JSON.parse(localStorage.getItem('guest_logs') || '[]');
          if (guestLogs.length > 0) {
              processLogsToChart(guestLogs);
          } else {
             // If completely new, empty chart is fine, or give 1 small fake entry to show it works
             // setWeeklyActivity([0, 0, 0, 0, 0, 0, 0]); 
          }
      }
      setQuote(MOTIVATION_QUOTES[Math.floor(Math.random() * MOTIVATION_QUOTES.length)]);
    };
    init();
  }, []);

  // Re-fetch chart when XP changes (so it updates instantly on action)
  useEffect(() => {
     if (isDemoMode) {
         const guestLogs = JSON.parse(localStorage.getItem('guest_logs') || '[]');
         processLogsToChart(guestLogs);
     }
     // For Auth users, we rely on the initial fetch or could set up subscription, but keeping it simple.
  }, [xp, isDemoMode]);

  const handleLogout = async () => { 
      if (!isDemoMode) await supabase.auth.signOut();
      localStorage.removeItem('sb-access-token');
      localStorage.removeItem('is-guest');
      navigate('/auth'); 
  };
  
  const handleDeleteNote = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!confirm(language === 'tr' ? 'Bu notu silmek istediğine emin misin?' : 'Delete this note?')) return;
    
    if (isDemoMode) {
        const updatedNotes = notes.filter(n => n.id !== id);
        const userCreatedNotes = updatedNotes.filter(n => n.user_id !== 'demo');
        localStorage.setItem('guest_notes', JSON.stringify(userCreatedNotes));
        setNotes(updatedNotes);
        return;
    }

    try {
        const { error } = await supabase.from('notes').delete().eq('id', id);
        if (error) throw error;
        setNotes(notes.filter(n => n.id !== id));
        setToastMsg(t('saved')); 
        setTimeout(() => setToastMsg(null), 2000);
    } catch (err) { alert("Silme hatası."); }
  };

  const handleCreateNote = async () => {
    if (activeTab === 'manual') {
        if (!manualTitle.trim()) { alert("Başlık zorunlu."); return; }
        setShowNewNoteModal(false); navigate('/notes', { state: { isNew: true, initialTitle: manualTitle } }); setManualTitle('');
    } else {
        if (!aiTopic) { alert("Konu zorunlu."); return; }
        setShowNewNoteModal(false); setLoadingOverlay({ show: true, msg: t('ai_thinking') });
        try {
            const html = await aiHelper.generateNote(aiTopic, aiGrade, aiDetails, language);
            setLoadingOverlay({ show: false, msg: '' }); 
            await addXp(250, 'note_create');
            navigate('/notes', { state: { initialContent: html, initialTitle: aiTopic, isNew: true } }); setAiTopic(''); setAiDetails('');
        } catch (error) { setLoadingOverlay({ show: false, msg: '' }); alert("Error."); }
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]; 
    if (!file || file.type !== 'application/pdf') return;
    setLoadingOverlay({ show: true, msg: t('pdf_analysis') + '...' });
    const reader = new FileReader();
    reader.onload = async (e) => {
        const base64Content = (e.target?.result as string).split(',')[1];
        try {
            const html = await aiHelper.analyzePdf(base64Content, language);
            setLoadingOverlay({ show: false, msg: '' });
            await addXp(250, 'pdf_analysis');
            navigate('/notes', { state: { initialContent: html, initialTitle: `Analiz: ${file.name}`, isNew: true } });
        } catch (error) { setLoadingOverlay({ show: false, msg: '' }); alert("PDF okunamadı."); }
    };
    reader.readAsDataURL(file);
  };

  const handleShare = async (e: React.MouseEvent, noteId: string) => {
    e.stopPropagation();
    const link = `${window.location.origin}/#/share/${noteId}`;
    try {
        await navigator.clipboard.writeText(link);
        setToastMsg(t('link_copied'));
        setTimeout(() => setToastMsg(null), 2000);
    } catch(err) { alert("Link: " + link); }
    if (!isDemoMode) supabase.from('notes').update({ is_public: true }).eq('id', noteId);
  };

  const handleSendFeedback = async () => {
    if(!feedbackContent.trim()) return;
    
    const { error } = await supabase.from('feedbacks').insert([
      { 
        content: feedbackContent, 
        user_id: user?.id || null 
      }
    ]);

    if (!error) {
      setShowFeedbackModal(false);
      setFeedbackContent('');
      setToastMsg(language === 'tr' ? 'Geri bildiriminiz başarıyla iletildi!' : 'Feedback received!');
    } else {
      console.error("Feedback error:", error);
      setToastMsg(language === 'tr' ? 'Bir hata oluştu.' : 'An error occurred.');
    }
    setTimeout(() => setToastMsg(null), 3000);
  };
  
  // Find max value to normalize bar heights
  const maxVal = Math.max(...weeklyActivity, 500); // Minimum 500 max scale for visuals

  return (
    <div className="h-full overflow-y-auto bg-[var(--bg-main)] p-4 md:p-8 relative">
      
      {/* MOBILE XP CARD */}
      <div className="md:hidden w-full bg-[#18181B] border border-[#27272A] rounded-2xl p-4 mb-6 flex items-center gap-4 shadow-lg">
        <div className="w-12 h-12 rounded-full border-2 border-yellow-500 flex items-center justify-center font-bold text-yellow-500 text-lg">{level}</div>
        <div className="flex-1">
            <div className="flex justify-between text-xs text-gray-400 font-bold uppercase mb-1"><span>XP</span><span>{xp} / {nextLevelXp}</span></div>
            <div className="w-full h-2 bg-[#27272A] rounded-full overflow-hidden"><div className="h-full bg-yellow-500" style={{ width: `${Math.min(100, (xp/nextLevelXp)*100)}%` }}></div></div>
        </div>
      </div>

      {loadingOverlay.show && <div className="absolute inset-0 bg-black/80 z-[100] flex flex-col items-center justify-center backdrop-blur-sm"><div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mb-4"></div><h2 className="text-xl font-bold text-white animate-pulse">{loadingOverlay.msg}</h2></div>}
      
      {toastMsg && <div className="fixed top-8 left-1/2 -translate-x-1/2 bg-green-600 text-white px-6 py-3 rounded-full shadow-xl font-bold z-[200] animate-fade-in-up"><i className="fas fa-check mr-2"></i>{toastMsg}</div>}

      {/* FEEDBACK BUTTON (PROFESSIONAL PLACEMENT) */}
      <div className="fixed bottom-8 right-8 z-40">
          <button 
            onClick={() => setShowFeedbackModal(true)}
            className="group flex items-center gap-3 bg-white text-black font-black px-6 py-4 rounded-full shadow-[0_15px_30px_rgba(255,255,255,0.1)] hover:scale-105 active:scale-95 transition-all"
          >
            <i className="fas fa-comment-dots text-lg"></i>
            <span className="text-xs uppercase tracking-widest hidden md:inline">Geri Bildirim</span>
          </button>
      </div>

      {/* FEEDBACK MODAL (FULL SCREEN BLUR) */}
      {showFeedbackModal && (
          <div className="fixed inset-0 bg-black/90 backdrop-blur-2xl z-[500] flex items-center justify-center p-4 animate-fade-in">
              <div className="bg-[#18181B] border border-white/5 w-full max-w-xl rounded-[40px] p-10 shadow-2xl relative overflow-hidden animate-fade-in-up">
                  {/* Decorative blur */}
                  <div className="absolute -top-24 -right-24 w-48 h-48 bg-purple-600/20 blur-[60px] rounded-full"></div>
                  
                  <div className="relative z-10">
                      <div className="flex justify-between items-start mb-10">
                          <div>
                              <h2 className="text-3xl font-black text-white tracking-tighter mb-2">Geri Bildirim 💎</h2>
                              <p className="text-gray-500 text-sm">TurboLearn'ü beraber geliştirelim. Önerilerin bizim için çok değerli.</p>
                          </div>
                          <button onClick={() => setShowFeedbackModal(false)} className="w-12 h-12 rounded-full bg-white/5 text-gray-500 hover:text-white flex items-center justify-center transition-colors">
                              <i className="fas fa-times text-xl"></i>
                          </button>
                      </div>

                      <div className="space-y-6">
                          <textarea 
                            value={feedbackContent}
                            onChange={(e) => setFeedbackContent(e.target.value)}
                            placeholder="Düşüncelerini buraya dökebilirsin..."
                            className="w-full h-48 bg-black/40 border border-white/5 rounded-[24px] p-6 text-white outline-none focus:border-purple-500/50 transition-all resize-none text-lg font-medium"
                          ></textarea>

                          <button 
                            onClick={handleSendFeedback}
                            disabled={!feedbackContent.trim()}
                            className="w-full bg-white text-black font-black py-5 rounded-[20px] text-lg hover:bg-zinc-100 transition-all active:scale-[0.98] disabled:opacity-30"
                          >
                            Mesajı Gönder
                          </button>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* NEW NOTE MODAL */}
      {showNewNoteModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#18181B] border border-[#27272A] w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-fade-in-up">
                <div className="bg-[#202025] p-4 flex justify-between items-center border-b border-[#27272A]"><h3 className="text-white font-bold text-lg">{t('create_note_modal')}</h3><button onClick={() => setShowNewNoteModal(false)} className="text-gray-400 hover:text-white"><i className="fas fa-times"></i></button></div>
                <div className="flex p-2 bg-[#18181B] gap-2"><button onClick={() => setActiveTab('manual')} className={`flex-1 py-3 text-sm font-bold rounded-xl ${activeTab === 'manual' ? 'bg-[#27272A] text-white ring-1 ring-white/10' : 'text-gray-500'}`}><i className="fas fa-pen mr-2"></i> {t('manual')}</button><button onClick={() => setActiveTab('ai')} className={`flex-1 py-3 text-sm font-bold rounded-xl ${activeTab === 'ai' ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white' : 'text-gray-500'}`}><i className="fas fa-magic mr-2"></i> {t('ai_assistant')}</button></div>
                <div className="p-6">{activeTab === 'manual' ? ( <div className="space-y-4"><div><label className="text-xs text-gray-500 font-bold uppercase mb-1 block">{t('note_title')}</label><input value={manualTitle} onChange={(e) => setManualTitle(e.target.value)} className="w-full bg-[#0F0F12] border border-[#27272A] rounded-xl p-3 text-white outline-none focus:border-purple-500 transition-colors" placeholder={t('ph_topic')} autoFocus /></div></div> ) : ( 
                  <div className="space-y-4">
                    <div><label className="text-xs text-gray-500 font-bold uppercase mb-1 block">{t('topic')}</label><input value={aiTopic} onChange={(e) => setAiTopic(e.target.value)} className="w-full bg-[#0F0F12] border border-[#27272A] rounded-xl p-3 text-white outline-none focus:border-purple-500 transition-colors" placeholder={t('ph_topic')} /></div>
                    <div><label className="text-xs text-gray-500 font-bold uppercase mb-1 block">{t('grade')}</label><select value={aiGrade} onChange={(e) => setAiGrade(e.target.value)} className="w-full bg-[#0F0F12] border border-[#27272A] rounded-xl p-3 text-white outline-none"><option value="9">9</option><option value="10">10</option><option value="11">11</option><option value="12">12</option><option value="Universite">Uni</option></select></div>
                    <div><label className="text-xs text-purple-400 font-bold uppercase mb-1 block flex justify-between"><span>{t('details')}</span> <span className="text-[10px] bg-purple-500/10 px-1 rounded">ÖNEMLİ</span></label><textarea value={aiDetails} onChange={(e) => setAiDetails(e.target.value)} className="w-full bg-[#0F0F12] border border-[#27272A] rounded-xl p-3 text-white outline-none h-24 resize-none focus:border-purple-500 transition-colors" placeholder={t('ph_details')} /></div>
                  </div> 
                )}</div>
                <div className="p-4 border-t border-[#27272A] flex justify-end"><button onClick={handleCreateNote} className="bg-white text-black font-bold py-3 px-8 rounded-xl shadow-lg hover:bg-gray-200 transition-all disabled:opacity-50 w-full md:w-auto" disabled={activeTab === 'manual' && !manualTitle.trim()}>{activeTab === 'manual' ? t('start') : t('create')}</button></div>
            </div>
        </div>
      )}

      {/* HEADER & WELCOME & STATS */}
      <div className="flex flex-col gap-6 mb-10">
          <div className="flex justify-between items-start">
             <div>
                <h1 className="text-3xl font-bold text-white mb-2">{t('welcome')} 👋</h1>
                <p className="text-gray-400 max-w-xl italic text-sm border-l-2 border-purple-500 pl-3">"{quote}"</p>
             </div>
             <button onClick={handleLogout} className="hidden md:block bg-[#27272A] hover:text-red-400 text-gray-400 border border-[#3F3F46] px-4 py-2 rounded-xl text-sm transition-all font-medium"><i className="fas fa-sign-out-alt"></i></button>
          </div>
          
          {/* VISUAL STATS CHART */}
          <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-6 relative overflow-hidden group hover:border-purple-500/30 transition-colors">
              <div className="flex justify-between items-center mb-6">
                 <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider"><i className="fas fa-chart-bar text-purple-500 mr-2"></i> Haftalık Aktivite (XP)</h3>
                 <span className="text-xs bg-purple-500/10 text-purple-400 px-2 py-1 rounded font-bold">Son 7 Gün</span>
              </div>
              <div className="flex items-end justify-between h-24 gap-2">
                 {weeklyActivity.map((val, i) => {
                    // Height as percentage of max value
                    const heightPercent = maxVal > 0 ? (val / maxVal) * 100 : 0;
                    return (
                        <div key={i} className="flex-1 flex flex-col items-center gap-2 group/bar">
                            <div className="w-full bg-[#27272A] rounded-t-lg relative overflow-hidden h-full flex items-end">
                                <div className="w-full bg-purple-600 rounded-t-lg transition-all duration-1000 group-hover/bar:bg-purple-400 relative" style={{ height: `${Math.max(5, heightPercent)}%` }}>
                                    {val > 0 && <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] text-white opacity-0 group-hover/bar:opacity-100 transition-opacity bg-black px-1 rounded">{val}</span>}
                                </div>
                            </div>
                            <span className="text-[10px] text-gray-500 font-bold">{['Pt','Sa','Ça','Pe','Cu','Ct','Pa'][i]}</span>
                        </div>
                    )
                 })}
              </div>
          </div>
      </div>
      
      <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="application/pdf" className="hidden" />

      {/* ACTION CARDS ROW */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-12">
          {/* NEW NOTE BUTTON - MAIN PLACE */}
          <button onClick={() => setShowNewNoteModal(true)} className="group flex flex-col items-center justify-center gap-2 p-5 bg-white text-black rounded-2xl transition-all hover:scale-105 shadow-xl shadow-white/5 relative overflow-hidden">
             <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-white opacity-50"></div>
             <div className="w-12 h-12 rounded-full bg-black/5 flex items-center justify-center text-2xl relative z-10 group-hover:bg-black/10 transition-colors"><i className="fas fa-plus"></i></div>
             <div className="font-bold text-sm relative z-10">{t('new_note')}</div>
          </button>

          <button onClick={() => fileInputRef.current?.click()} className="group flex flex-col items-center justify-center gap-2 p-5 bg-[#18181B] border border-[#27272A] hover:border-indigo-500 text-white rounded-2xl transition-all hover:-translate-y-1 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-2 opacity-10"><i className="fas fa-file-pdf text-6xl"></i></div>
              <div className="w-10 h-10 rounded-full bg-indigo-600/20 text-indigo-400 flex items-center justify-center text-lg"><i className="fas fa-file-pdf"></i></div>
              <div className="font-bold text-xs">{t('pdf_analysis')}</div>
          </button>
          
          <Link to="/youtube" className="flex flex-col items-center justify-center gap-2 p-5 bg-[#18181B] border border-[#27272A] hover:border-red-500 text-white rounded-2xl transition-all hover:-translate-y-1 group relative overflow-hidden">
              <div className="absolute top-0 right-0 p-2 opacity-10"><i className="fab fa-youtube text-6xl"></i></div>
              <div className="w-10 h-10 rounded-full bg-red-600/20 text-red-400 flex items-center justify-center text-lg"><i className="fab fa-youtube"></i></div>
              <div className="font-bold text-xs">YouTube</div>
          </Link>
          
          <Link to="/exam" className="flex flex-col items-center justify-center gap-2 p-5 bg-[#18181B] border border-[#27272A] hover:border-purple-500 text-white rounded-2xl transition-all hover:-translate-y-1 group relative overflow-hidden">
              <div className="absolute top-0 right-0 p-2 opacity-10"><i className="fas fa-graduation-cap text-6xl"></i></div>
              <div className="w-10 h-10 rounded-full bg-purple-600/20 text-purple-400 flex items-center justify-center text-lg"><i className="fas fa-file-signature"></i></div>
              <div className="font-bold text-xs">{t('exam_center_card')}</div>
          </Link>
          
          <button onClick={() => window.dispatchEvent(new Event('open-pomodoro'))} className="flex flex-col items-center justify-center gap-2 p-5 bg-[#18181B] border border-[#27272A] hover:border-green-500 text-white rounded-2xl transition-all hover:-translate-y-1 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-2 opacity-10"><i className="fas fa-clock text-6xl"></i></div>
              <div className="w-10 h-10 rounded-full bg-green-600/20 text-green-400 flex items-center justify-center text-lg"><i className="fas fa-stopwatch"></i></div>
              <div className="font-bold text-xs">{t('pomodoro')}</div>
          </button>
      </div>

      {/* LIST HEADER */}
      <div className="flex items-center justify-between mb-4 px-2">
          <h2 className="text-gray-400 font-bold text-xs uppercase tracking-widest">{t('my_files')}</h2>
          <span className="text-gray-600 text-xs font-mono">{notes.length} Dosya</span>
      </div>

      {/* NOTES LIST */}
      <div className="flex flex-col pb-20 space-y-3">
        {loadingNotes ? [1,2,3].map(i => <div key={i} className="h-20 bg-[#18181B] rounded-xl animate-pulse border border-[#27272A]"></div>) : notes.map(note => (
            <NoteRow 
                key={note.id} 
                note={note} 
                onClick={() => navigate('/notes', { state: { noteId: note.id, initialTitle: note.title, initialContent: note.body_html } })} 
                onShare={(e) => handleShare(e, note.id)}
                onDelete={(e) => handleDeleteNote(e, note.id)}
            />
        ))}

        {!loadingNotes && notes.length === 0 && (
            <div className="py-20 text-center border-2 border-dashed border-[#27272A] rounded-2xl bg-[#18181B]/30">
                <div className="w-16 h-16 bg-[#27272A] rounded-full flex items-center justify-center mx-auto mb-4"><i className="fas fa-cloud-upload-alt text-2xl text-gray-600"></i></div>
                <h3 className="text-white font-medium">{t('empty_folder')}</h3>
                <p className="text-gray-500 text-sm mt-2">Yeni not oluşturarak başla.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

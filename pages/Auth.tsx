import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { useLanguage } from '../lib/LanguageContext';

const Auth: React.FC = () => {
  const navigate = useNavigate();
  const { language, setLanguage, t } = useLanguage();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAccepted, setIsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isLogin && !isAccepted) {
      setError(language === 'tr' ? "Devam etmek için lütfen güncellemeleri kabul edin." : "Please accept updates to continue.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (isLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (data.user) navigate('/');
      } else {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (data.user) {
          alert(language === 'tr' ? "Kayıt başarılı! Şimdi giriş yapabilirsin." : "Signup successful! You can now log in.");
          setIsLogin(true);
        }
      }
    } catch (err: any) {
      setError(err.message || "Authentication error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = () => {
    localStorage.setItem('sb-access-token', 'guest-token');
    localStorage.setItem('is-guest', 'true');
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#09090b] text-white relative px-4 overflow-hidden font-sans">
      {/* Dynamic Background Blur Effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full"></div>

      {/* 🛡️ PREMIUM PILL TOGGLE DESIGN */}
      <div className="absolute top-8 right-8 z-50">
          <div className="flex items-center bg-[#18181B] border border-[#27272A] rounded-full p-1 w-[110px] relative h-[40px] shadow-2xl">
              <div 
                className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-full transition-all duration-300 ease-in-out shadow-lg ${language === 'tr' ? 'left-1' : 'left-[calc(50%+1px)]'}`}
              ></div>
              
              <button 
                  onClick={() => setLanguage('tr')} 
                  className={`flex-1 text-[11px] font-black z-10 transition-colors duration-300 ${language === 'tr' ? 'text-black' : 'text-gray-500'}`}
              >
                  TR
              </button>
              <button 
                  onClick={() => setLanguage('en')} 
                  className={`flex-1 text-[11px] font-black z-10 transition-colors duration-300 ${language === 'en' ? 'text-black' : 'text-gray-500'}`}
              >
                  EN
              </button>
          </div>
      </div>

      <div className="w-full max-w-[390px] animate-fade-in-up z-10">
        {/* Branding Section */}
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-black text-3xl font-black mb-6 shadow-[0_0_40px_rgba(255,255,255,0.2)] rotate-3">
            S
          </div>
          <h1 className="text-4xl font-black tracking-tighter mb-2">StudyFlow</h1>
          <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.3em]">
            {isLogin ? t('login') : t('signup')}
          </p>
        </div>

        {/* Status Messaging */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] font-bold text-center animate-fade-in flex items-center justify-center gap-2">
            <i className="fas fa-exclamation-circle text-xs"></i> {error}
          </div>
        )}

        {/* Main Authentication Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-zinc-600 ml-2 uppercase tracking-widest">{t('email')}</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              className="w-full bg-[#121214] border border-white/5 rounded-2xl px-6 py-4 text-sm text-white focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 outline-none transition-all placeholder-zinc-800" 
              placeholder="name@school.com" 
              required 
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-zinc-600 ml-2 uppercase tracking-widest">{t('password')}</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              className="w-full bg-[#121214] border border-white/5 rounded-2xl px-6 py-4 text-sm text-white focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 outline-none transition-all placeholder-zinc-800" 
              placeholder="••••••••" 
              required 
            />
          </div>

          {!isLogin && (
            <div 
              onClick={() => setIsAccepted(!isAccepted)}
              className={`group flex items-start gap-4 p-4 rounded-2xl border transition-all cursor-pointer select-none mt-2 ${isAccepted ? 'bg-purple-500/10 border-purple-500/50 shadow-lg' : 'bg-white/5 border-white/5 hover:border-white/10'}`}
            >
              <div className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center transition-all border-2 ${isAccepted ? 'bg-purple-500 border-purple-500' : 'bg-transparent border-zinc-700 group-hover:border-zinc-500'}`}>
                {isAccepted && <i className="fas fa-check text-white text-[10px]"></i>}
              </div>
              <p className={`text-[11px] leading-relaxed font-bold transition-colors flex-1 ${isAccepted ? 'text-purple-200' : 'text-zinc-500'}`}>
                {t('marketing_accept')}
              </p>
            </div>
          )}

          {/* 🚀 PRIMARY LOGIN BUTTON - RESIZED TO 80% (py-4, text-sm) */}
          <button 
            type="submit" 
            disabled={loading || (!isLogin && !isAccepted)} 
            className={`w-full font-black py-4 rounded-2xl transition-all text-sm mt-6 shadow-[0_10px_20px_rgba(0,0,0,0.2)] active:scale-95 flex items-center justify-center gap-3 ${
              loading || (!isLogin && !isAccepted) 
              ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed opacity-40' 
              : 'bg-white text-black hover:bg-zinc-100 hover:scale-[1.01]'
            }`}
          >
            {loading ? <i className="fas fa-circle-notch fa-spin text-sm"></i> : (isLogin ? t('login') : t('signup'))}
          </button>
        </form>

        {/* Visual Divider */}
        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/5"></div>
          </div>
          <div className="relative flex justify-center text-[9px] uppercase font-black tracking-[0.4em]">
            <span className="bg-[#09090b] px-4 text-zinc-700">{language === 'tr' ? 'VEYA' : 'OR'}</span>
          </div>
        </div>

        {/* 🚀 GUEST ACCESS BUTTON - RESIZED TO 80% (py-4, text-sm) */}
        <button 
          onClick={handleGuestLogin} 
          className="w-full bg-gradient-to-r from-purple-900/30 to-indigo-900/30 hover:from-purple-800/40 hover:to-indigo-800/40 text-purple-200 border border-purple-500/20 font-black py-4 rounded-2xl transition-all flex items-center justify-center gap-3 text-sm group shadow-xl active:scale-95"
        >
          <i className="fas fa-user-astronaut text-lg text-purple-400 group-hover:animate-bounce"></i> 
          {language === 'tr' ? 'MİSAFİR OLARAK DENE' : 'EXPLORE AS GUEST'}
        </button>

        {/* View Toggling (Login/Signup Switch) */}
        <p className="mt-10 text-center text-[11px] text-zinc-600 font-bold uppercase tracking-widest">
          {isLogin ? t('no_account') : t('have_account')} 
          <button 
            onClick={() => { setIsLogin(!isLogin); setError(null); }} 
            className="text-white hover:text-purple-400 ml-2 transition-colors border-b-2 border-white hover:border-purple-400"
          >
            {isLogin ? t('signup') : t('login')}
          </button>
        </p>
      </div>
    </div>
  );
};

export default Auth;
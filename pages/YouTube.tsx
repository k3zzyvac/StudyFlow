import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { aiHelper } from '../lib/aiHelper';
import { useLanguage } from '../lib/LanguageContext';
import { useGamification } from '../lib/GamificationContext';

const YouTube: React.FC = () => {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { addXp } = useGamification();
  const [url, setUrl] = useState('');
  const [manualText, setManualText] = useState('');
  const [step, setStep] = useState<'input-url' | 'loading-url' | 'input-text' | 'loading-text' | 'result'>('input-url');
  const [summary, setSummary] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleUrlSubmit = async () => {
    if (!url.trim()) return;
    setStep('loading-url');
    setErrorMsg(null);
    
    try {
        // Call local backend to handle CORS and scraping
        const response = await fetch('/api/transcript', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ youtubeUrl: url })
        });

        if (response.status === 422) {
            // Transcript not available, fallback to manual
            setStep('input-text');
            return;
        }

        if (!response.ok) throw new Error("Backend error");

        const data = await response.json();
        setSummary(data.summary);
        setStep('result');
        await addXp(500); // Big reward for video
    } catch (error) {
        console.error("YouTube Error:", error);
        // On generic error, also offer manual text
        setStep('input-text');
    }
  };

  const handleTextSubmit = async () => {
    if (!manualText.trim()) return;
    setStep('loading-text');
    try {
        const summaryHtml = await aiHelper.summarizeText(manualText, language);
        setSummary(summaryHtml);
        setStep('result');
        await addXp(250);
    } catch(e) { 
        alert("Hata oluştu."); 
        setStep('input-text'); 
    }
  };

  const handleSaveAsNote = async () => {
    if (!summary) return;
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const title = `Video Analizi: ${new Date().toLocaleDateString()}`;
      
      // If user is guest/demo or supabase fails
      if (!user) {
          navigate('/notes', { state: { initialTitle: title, initialContent: summary, isNew: true } });
          return;
      }

      const { data, error } = await supabase.from('notes').insert([{ user_id: user.id, title: title, body_html: summary, type: 'ai' }]).select().single();
      
      if (error) throw error;
      
      if (data) navigate('/notes', { state: { noteId: data.id, initialTitle: data.title, initialContent: data.body_html } });
    } catch (e) { 
        // Fallback: Open in editor even if save fails
        navigate('/notes', { state: { initialTitle: "Video Notu", initialContent: summary, isNew: true } }); 
    } 
    finally { setSaving(false); }
  };

  return (
    <div className="h-full overflow-y-auto bg-[var(--bg-main)] p-4 md:p-8 flex items-center justify-center">
      <div className="w-full max-w-4xl">
          <div className="flex items-center gap-4 mb-8">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-700 to-red-500 flex items-center justify-center text-white text-3xl shadow-lg shadow-red-900/50">
                  <i className="fab fa-youtube"></i>
              </div>
              <div>
                  <h1 className="text-3xl font-bold text-white">{t('yt_title')}</h1>
                  <p className="text-gray-400">{t('yt_desc')}</p>
              </div>
          </div>

          <div className="bg-[#18181B] border border-[#27272A] rounded-3xl p-8 shadow-2xl relative overflow-hidden transition-all">
             
             {/* STEP 1: URL INPUT */}
             {(step === 'input-url' || step === 'loading-url') && (
                <div className="space-y-6 animate-fade-in">
                    <div className="relative">
                        <i className="fas fa-link absolute left-4 top-4 text-gray-500"></i>
                        <input 
                            value={url} 
                            onChange={(e) => setUrl(e.target.value)} 
                            className="w-full bg-[#0F0F12] border border-[#27272A] rounded-xl py-4 pl-12 pr-4 text-white outline-none focus:border-red-600 transition-colors" 
                            placeholder={t('ph_yt_link')} 
                        />
                    </div>
                    <button 
                        onClick={handleUrlSubmit} 
                        disabled={!url || step === 'loading-url'} 
                        className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                    >
                        {step === 'loading-url' ? (
                            <><i className="fas fa-circle-notch fa-spin"></i> {t('yt_checking')}</>
                        ) : (
                            <><i className="fas fa-search"></i> {t('yt_analyze_link')}</>
                        )}
                    </button>
                    {step === 'loading-url' && (
                        <p className="text-center text-xs text-gray-500 animate-pulse">
                            Video sunucuda indiriliyor ve analiz ediliyor... (Bu işlem 10-20sn sürebilir)
                        </p>
                    )}
                </div>
             )}

             {/* STEP 2: FALLBACK TO TEXT */}
             {(step === 'input-text' || step === 'loading-text') && (
                <div className="animate-fade-in-up">
                    <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-xl mb-6 flex items-start gap-3">
                        <i className="fas fa-exclamation-triangle text-red-500 mt-1"></i>
                        <div>
                            <h4 className="text-red-400 font-bold text-sm">{t('yt_error_title')}</h4>
                            <p className="text-red-300/70 text-xs mt-1">{t('yt_error_desc')}</p>
                        </div>
                    </div>
                    
                    <textarea 
                        value={manualText} 
                        onChange={(e) => setManualText(e.target.value)} 
                        className="w-full h-64 bg-[#0F0F12] border border-[#27272A] rounded-xl p-4 text-sm text-gray-300 outline-none focus:border-red-600/50 resize-none font-mono" 
                        placeholder={t('yt_paste_text')}
                    ></textarea>
                    
                    <button 
                        onClick={handleTextSubmit} 
                        disabled={!manualText || step === 'loading-text'} 
                        className="w-full mt-4 bg-white text-black font-bold py-4 rounded-xl hover:bg-gray-200 transition-colors shadow-lg flex items-center justify-center gap-2"
                    >
                        {step === 'loading-text' ? (
                            <><i className="fas fa-circle-notch fa-spin"></i> {t('ai_thinking')}</>
                        ) : (
                            <><i className="fas fa-magic"></i> {t('yt_analyze_text')}</>
                        )}
                    </button>
                </div>
             )}

             {/* STEP 3: RESULT */}
             {step === 'result' && summary && (
                <div className="animate-fade-in">
                    <div className="flex justify-between items-center mb-6 border-b border-[#27272A] pb-4">
                        <h3 className="text-white font-bold text-xl flex items-center gap-2">
                            <i className="fas fa-check-circle text-green-500"></i> {t('yt_summary_ready')}
                        </h3>
                        <button onClick={handleSaveAsNote} disabled={saving} className="bg-green-600 hover:bg-green-500 text-white px-6 py-2 rounded-lg font-bold shadow-lg transition-all flex items-center gap-2">
                            {saving ? <i className="fas fa-circle-notch fa-spin"></i> : <i className="fas fa-save"></i>} {t('saved')}
                        </button>
                    </div>
                    <div className="prose prose-invert max-w-none bg-[#0F0F12] p-8 rounded-2xl border border-[#27272A] max-h-[60vh] overflow-y-auto" dangerouslySetInnerHTML={{ __html: summary }}></div>
                </div>
             )}

          </div>
      </div>
    </div>
  );
};

export default YouTube;
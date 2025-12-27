import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { aiHelper } from '../lib/aiHelper';
import { useLanguage } from '../lib/LanguageContext';
import { useGamification } from '../lib/GamificationContext';
import { Flashcard } from '../types';

const FONTS = [{ name: 'Clarika', value: 'Inter, sans-serif' }, { name: 'Arial', value: 'Arial' }, { name: 'Times New Roman', value: 'Times New Roman' }, { name: 'Courier New', value: 'Courier New' }, { name: 'Georgia', value: 'Georgia' }, { name: 'Verdana', value: 'Verdana' }];

const Notes: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { t, language } = useLanguage();
    const { addXp } = useGamification();
    const state = location.state as any;

    const [noteId, setNoteId] = useState<string | null>(state?.noteId || null);
    const [editorTitle, setEditorTitle] = useState(state?.initialTitle || 'Untitled');
    const [saving, setSaving] = useState(false);
    const [showToast, setShowToast] = useState(false);
    const [loadingStatus, setLoadingStatus] = useState<string | null>(null);
    const [isChatLoading, setIsChatLoading] = useState(false);
    const [activeStyles, setActiveStyles] = useState({ bold: false, italic: false, underline: false, justifyLeft: true, justifyCenter: false, justifyRight: false, justifyFull: false, listUl: false, listOl: false });
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [chatInput, setChatInput] = useState('');
    const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'model', content: string }[]>([{ role: 'model', content: language === 'tr' ? "Merhaba! Ben öğretmeninim." : "Hello! I am your teacher." }]);
    const [showMindMap, setShowMindMap] = useState(false);
    const [mindMapCode, setMindMapCode] = useState('');
    const [mapScale, setMapScale] = useState(1);
    const [mapPos, setMapPos] = useState({ x: 0, y: 0 });
    const isDraggingMap = useRef(false);
    const lastMousePos = useRef({ x: 0, y: 0 });
    const [isSpeaking, setIsSpeaking] = useState(false);

    // Flashcards States
    const [showFlashcards, setShowFlashcards] = useState(false);
    const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
    const [currentCardIndex, setCurrentCardIndex] = useState(0);
    const [isCardFlipped, setIsCardFlipped] = useState(false);

    const editorRef = useRef<HTMLDivElement>(null);
    const imageInputRef = useRef<HTMLInputElement>(null);
    const mermaidRef = useRef<HTMLDivElement>(null);
    const chatBottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const initNote = async () => {
            if (noteId && !state?.initialContent) {
                const { data } = await supabase.from('notes').select('*').eq('id', noteId).single();
                if (data && editorRef.current) {
                    editorRef.current.innerHTML = data.body_html;
                    setEditorTitle(data.title);
                } else {
                    // Try LocalStorage (Guest Mode)
                    const localNotes = JSON.parse(localStorage.getItem('guest_notes') || '[]');
                    const found = localNotes.find((n: any) => n.id === noteId);
                    if (found && editorRef.current) {
                        editorRef.current.innerHTML = found.body_html;
                        setEditorTitle(found.title);
                    }
                }
            } else if (state?.initialContent && editorRef.current) {
                editorRef.current.innerHTML = state.initialContent;
            } else if (editorRef.current && editorRef.current.innerHTML === "") {
                editorRef.current.innerHTML = "<p>...</p>";
            }
        };
        initNote();
    }, [noteId, state]);

    useEffect(() => { chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [chatHistory, isChatLoading, isChatOpen]);

    const updateActiveStates = () => { try { setActiveStyles({ bold: document.queryCommandState('bold'), italic: document.queryCommandState('italic'), underline: document.queryCommandState('underline'), justifyLeft: document.queryCommandState('justifyLeft'), justifyCenter: document.queryCommandState('justifyCenter'), justifyRight: document.queryCommandState('justifyRight'), justifyFull: document.queryCommandState('justifyFull'), listUl: document.queryCommandState('insertUnorderedList'), listOl: document.queryCommandState('insertOrderedList'), }); } catch (e) { } };

    const saveNote = useCallback(async () => {
        if (!editorRef.current) return;
        setSaving(true);

        const { data: { user } } = await supabase.auth.getUser();

        // Payloads
        const body = editorRef.current.innerHTML;
        const title = editorTitle;
        const timestamp = new Date().toISOString();

        try {
            if (!user) {
                // GUEST MODE SAVE (LocalStorage)
                const localNotes = JSON.parse(localStorage.getItem('guest_notes') || '[]');

                if (noteId) {
                    // Update existing
                    const updated = localNotes.map((n: any) => n.id === noteId ? { ...n, title, body_html: body, updated_at: timestamp } : n);
                    localStorage.setItem('guest_notes', JSON.stringify(updated));
                } else {
                    // Create new
                    const newId = 'guest_' + Date.now();
                    const newNote = { id: newId, user_id: 'guest', title, body_html: body, type: 'normal', created_at: timestamp, updated_at: timestamp };
                    localNotes.push(newNote);
                    localStorage.setItem('guest_notes', JSON.stringify(localNotes));
                    setNoteId(newId);
                    addXp(250);
                }
            } else {
                // SUPABASE SAVE
                const payload: any = { user_id: user.id, title, body_html: body, type: 'normal', updated_at: timestamp };
                if (noteId) await supabase.from('notes').update(payload).eq('id', noteId);
                else {
                    const { data } = await supabase.from('notes').insert([payload]).select().single();
                    if (data) {
                        setNoteId(data.id);
                        addXp(250);
                    }
                }
            }
            setShowToast(true); setTimeout(() => setShowToast(false), 2000);
        } catch (e) {
            alert("Save Failed");
        } finally { setSaving(false); }
    }, [noteId, editorTitle]);

    const handleChatSend = async () => {
        if (!chatInput.trim()) return;
        const currentNote = editorRef.current?.innerText || "";
        const userMsg = { role: 'user' as const, content: chatInput };
        setChatHistory(prev => [...prev, userMsg]);
        setChatInput(''); setIsChatLoading(true);
        try { const reply = await aiHelper.chat(userMsg.content, chatHistory, currentNote, language); setChatHistory(prev => [...prev, { role: 'model', content: reply }]); } catch (e) { setChatHistory(prev => [...prev, { role: 'model', content: "Error." }]); } finally { setIsChatLoading(false); }
    };

    // Improved Chat Insertion with Style
    const handleInsertToEditor = (content: string) => {
        editorRef.current?.focus();
        // Wrap content in a specific class for styling - Professional Block Design
        const formattedContent = `<div class="ai-chat-insert">${content}</div><p><br/></p>`;
        document.execCommand('insertHTML', false, formattedContent);
    };

    const handlePdfExport = () => {
        const element = document.getElementById('printable-area');
        const html2pdf = (window as any).html2pdf;
        if (element && html2pdf) {
            document.body.classList.add('pdf-mode');
            html2pdf().set({
                margin: [10, 10, 10, 10],
                filename: `${editorTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true, letterRendering: true, scrollY: 0 },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
                pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
            }).from(element).save().then(() => {
                document.body.classList.remove('pdf-mode');
            });
        }
    };

    const execCmd = (command: string, value: string | undefined = undefined) => { document.execCommand(command, false, value); editorRef.current?.focus(); updateActiveStates(); };
    const handleFontChange = (e: React.ChangeEvent<HTMLSelectElement>) => execCmd('fontName', e.target.value);
    const insertTable = () => execCmd('insertHTML', `<table style="width:100%; border-collapse: collapse; margin: 1em 0; page-break-inside: avoid;"><thead><tr><th style="border:1px solid #3f3f46; padding:8px;">H1</th><th style="border:1px solid #3f3f46; padding:8px;">H2</th></tr></thead><tbody><tr><td style="border:1px solid #3f3f46; padding:8px;">...</td><td style="border:1px solid #3f3f46; padding:8px;">...</td></tr></tbody></table><p><br/></p>`);
    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => { const file = e.target.files?.[0]; if (file) { const reader = new FileReader(); reader.onload = (re) => { if (re.target?.result) execCmd('insertImage', re.target.result as string); }; reader.readAsDataURL(file); } };

    const handleGenerateMindMap = async () => {
        if (!editorRef.current) return;
        setLoadingStatus(t('map_drawing')); setShowMindMap(true); setMapScale(1); setMapPos({ x: 0, y: 0 });
        try { const content = editorRef.current.innerText; const code = await aiHelper.generateMindMap(content, language); setMindMapCode(code); addXp(50); } catch (e) { setMindMapCode("graph TD; A[Error] --> B[Fail]"); } finally { setLoadingStatus(null); }
    };

    const handleGenerateFlashcards = async () => {
        if (!editorRef.current) return;
        const content = editorRef.current.innerText;
        if (!content || content.length < 50) {
            alert(language === 'tr' ? "Not içeriği çok kısa." : "Note content too short.");
            return;
        }
        setLoadingStatus(language === 'tr' ? 'Kartlar Hazırlanıyor...' : 'Generating Flashcards...');
        try {
            const cards = await aiHelper.generateFlashcards(content, language);
            if (cards && cards.length > 0) {
                setFlashcards(cards);
                setCurrentCardIndex(0);
                setIsCardFlipped(false);
                setShowFlashcards(true);
                addXp(100);
            } else {
                alert("No cards generated.");
            }
        } catch (error) {
            alert("Error generating flashcards.");
        } finally {
            setLoadingStatus(null);
        }
    };

    useEffect(() => { if (showMindMap && mindMapCode && mermaidRef.current) { mermaidRef.current.innerHTML = mindMapCode; try { (window as any).mermaid?.init(undefined, mermaidRef.current); } catch (e) { mermaidRef.current.innerHTML = "Syntax Error"; } } }, [showMindMap, mindMapCode]);

    const toggleSpeech = () => { if (isSpeaking) { window.speechSynthesis.cancel(); setIsSpeaking(false); } else { if (!editorRef.current) return; const utterance = new SpeechSynthesisUtterance(editorRef.current.innerText); utterance.lang = language === 'tr' ? 'tr-TR' : 'en-US'; utterance.onend = () => setIsSpeaking(false); window.speechSynthesis.speak(utterance); setIsSpeaking(true); } };

    // Mind Map Wheel Zoom Handler
    const handleWheel = (e: React.WheelEvent) => {
        e.stopPropagation();
        const delta = -e.deltaY * 0.001;
        setMapScale(prev => Math.min(5, Math.max(0.1, prev + delta)));
    };

    return (
        <div className="flex h-screen bg-[#0F0F12] overflow-hidden relative">
            {showToast && <div className="fixed bottom-8 right-8 bg-[#18181B] border border-green-500/30 text-white px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 z-[100]"><i className="fas fa-check-circle text-green-500"></i><span className="font-medium text-sm">{t('saved')}</span></div>}
            <input type="file" ref={imageInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
            {loadingStatus && (<div className="fixed inset-0 bg-black/70 z-[300] flex flex-col items-center justify-center backdrop-blur-sm"><div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mb-4"></div><h3 className="text-white font-bold text-xl animate-pulse">{loadingStatus}</h3></div>)}

            {/* FLASHCARDS MODAL */}
            {showFlashcards && (
                <div className="absolute inset-0 bg-black/90 z-[250] flex flex-col items-center justify-center p-4 backdrop-blur-md">
                    <button onClick={() => setShowFlashcards(false)} className="absolute top-8 right-8 text-gray-400 hover:text-white text-3xl transition-colors"><i className="fas fa-times"></i></button>
                    <h2 className="text-2xl font-bold text-white mb-2 tracking-wide uppercase">{language === 'tr' ? 'Ezber Kartları' : 'Flashcards'}</h2>
                    <p className="text-gray-500 mb-8 font-mono">{currentCardIndex + 1} / {flashcards.length}</p>

                    {/* 3D Card Container */}
                    <div className="w-full max-w-xl h-80 perspective-1000 cursor-pointer group" onClick={() => setIsCardFlipped(!isCardFlipped)}>
                        <div className={`flip-card w-full h-full ${isCardFlipped ? 'flipped' : ''}`}>
                            <div className="flip-card-inner">
                                {/* Front */}
                                <div className="flip-card-front shadow-2xl">
                                    <span className="text-gray-500 text-xs font-bold uppercase tracking-widest absolute top-6">{language === 'tr' ? 'SORU' : 'QUESTION'}</span>
                                    <p className="text-2xl font-bold text-center leading-relaxed px-4">{flashcards[currentCardIndex].front}</p>
                                    <span className="text-gray-600 text-xs absolute bottom-6 opacity-50"><i className="fas fa-sync-alt mr-2"></i> {language === 'tr' ? 'Çevirmek için tıkla' : 'Click to flip'}</span>
                                </div>
                                {/* Back */}
                                <div className="flip-card-back shadow-2xl shadow-purple-900/50">
                                    <span className="text-purple-200 text-xs font-bold uppercase tracking-widest absolute top-6">{language === 'tr' ? 'CEVAP' : 'ANSWER'}</span>
                                    <p className="text-2xl font-bold text-center leading-relaxed px-4">{flashcards[currentCardIndex].back}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Controls */}
                    <div className="flex gap-6 mt-10">
                        <button onClick={(e) => { e.stopPropagation(); if (currentCardIndex > 0) { setCurrentCardIndex(p => p - 1); setIsCardFlipped(false); } }} disabled={currentCardIndex === 0} className="w-14 h-14 rounded-full bg-[#27272A] text-white hover:bg-[#3F3F46] disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center text-xl transition-all"><i className="fas fa-arrow-left"></i></button>
                        <button onClick={(e) => { e.stopPropagation(); if (currentCardIndex < flashcards.length - 1) { setCurrentCardIndex(p => p + 1); setIsCardFlipped(false); } }} disabled={currentCardIndex === flashcards.length - 1} className="w-14 h-14 rounded-full bg-white text-black hover:scale-110 disabled:opacity-30 disabled:scale-100 disabled:cursor-not-allowed flex items-center justify-center text-xl transition-all shadow-lg shadow-white/10"><i className="fas fa-arrow-right"></i></button>
                    </div>
                </div>
            )}

            {/* MIND MAP MODAL */}
            {showMindMap && (
                <div className="absolute inset-0 bg-black/95 z-[200] flex flex-col items-center justify-center p-4 backdrop-blur-md" onClick={(e) => e.stopPropagation()}>
                    <div className="w-full max-w-6xl flex justify-between items-center mb-4 z-50">
                        <h2 className="text-xl font-bold text-white"><i className="fas fa-project-diagram text-blue-500 mr-3"></i>{t('mind_map')}</h2>
                        <div className="flex gap-2">
                            <button onClick={() => setMapScale(s => Math.max(0.1, s - 0.2))} className="bg-[#27272A] p-2 rounded text-white hover:bg-gray-700 transition-colors"><i className="fas fa-minus"></i></button>
                            <button onClick={() => setMapScale(s => Math.min(5, s + 0.2))} className="bg-[#27272A] p-2 rounded text-white hover:bg-gray-700 transition-colors"><i className="fas fa-plus"></i></button>
                            <button onClick={() => { setMapScale(1); setMapPos({ x: 0, y: 0 }); }} className="bg-[#27272A] p-2 rounded text-white hover:bg-gray-700 transition-colors"><i className="fas fa-compress"></i></button>
                            <button onClick={() => setShowMindMap(false)} className="text-gray-400 hover:text-white text-xl ml-4"><i className="fas fa-times"></i></button>
                        </div>
                    </div>
                    <div
                        className={`flex-1 w-full bg-[#0F0F12] border border-[#27272A] rounded-xl overflow-hidden relative ${isDraggingMap.current ? 'cursor-grabbing' : 'cursor-grab'}`}
                        onWheel={handleWheel}
                        onMouseDown={(e) => {
                            if (e.button !== 0) return; // Only left click
                            isDraggingMap.current = true;
                            lastMousePos.current = { x: e.clientX, y: e.clientY };
                            // Force update to show grabbing cursor immediately (optional react state update could be used, but ref is faster)
                            e.currentTarget.style.cursor = 'grabbing';
                        }}
                        onMouseMove={(e) => {
                            if (!isDraggingMap.current) return;
                            e.preventDefault();
                            setMapPos(p => ({ x: p.x + (e.clientX - lastMousePos.current.x), y: p.y + (e.clientY - lastMousePos.current.y) }));
                            lastMousePos.current = { x: e.clientX, y: e.clientY };
                        }}
                        onMouseUp={(e) => {
                            isDraggingMap.current = false;
                            e.currentTarget.style.cursor = 'grab';
                        }}
                        onMouseLeave={(e) => {
                            isDraggingMap.current = false;
                            e.currentTarget.style.cursor = 'grab';
                        }}
                    >
                        <div ref={mermaidRef} className="mermaid origin-center absolute inset-0 flex items-center justify-center pointer-events-none select-none" style={{ transform: `translate(${mapPos.x}px, ${mapPos.y}px) scale(${mapScale})`, transition: isDraggingMap.current ? 'none' : 'transform 0.1s ease-out' }}></div>
                        <div className="absolute bottom-4 right-4 text-xs text-gray-500 pointer-events-none bg-black/50 px-2 py-1 rounded">Scroll to Zoom • Left Click Drag to Move</div>
                    </div>
                </div>
            )}

            <div className="flex-1 flex flex-col h-full overflow-hidden" onClick={(e) => e.stopPropagation()}>
                <div className="h-14 flex items-center justify-between px-4 md:px-6 border-b border-[#27272A] bg-[#18181B] shrink-0 gap-2"><div className="flex items-center gap-4 flex-1"><div onClick={() => navigate('/')} className="text-gray-400 hover:text-white cursor-pointer"><i className="fas fa-arrow-left"></i></div><input value={editorTitle} onChange={(e) => setEditorTitle(e.target.value)} className="bg-transparent text-white font-medium focus:outline-none w-full md:w-64" /></div><div className="flex items-center gap-2"><button onClick={toggleSpeech} className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${isSpeaking ? 'text-red-500 animate-pulse' : 'text-gray-400 hover:text-white'}`}><i className={`fas ${isSpeaking ? 'fa-stop' : 'fa-headphones'}`}></i></button><button onClick={handleGenerateFlashcards} className="text-gray-400 hover:text-yellow-400 p-2" title="Kartlar"><i className="fas fa-layer-group"></i></button><button onClick={handleGenerateMindMap} className="text-gray-400 hover:text-blue-400 p-2" title="Harita"><i className="fas fa-project-diagram"></i></button><button onClick={saveNote} className="text-gray-400 hover:text-white p-2"><i className="fas fa-save"></i></button><button onClick={handlePdfExport} className="text-gray-400 hover:text-white p-2"><i className="fas fa-file-pdf"></i></button></div></div>
                <div className="flex items-center gap-2 px-4 py-2 border-b border-[#27272A] bg-[#18181B] overflow-x-auto whitespace-nowrap scrollbar-hide"><select onChange={handleFontChange} className="bg-[#27272A] text-white text-xs rounded px-2 py-1 border border-[#3F3F46] outline-none">{FONTS.map(f => <option key={f.value} value={f.value}>{f.name}</option>)}</select><div className="h-6 w-[1px] bg-[#3F3F46] mx-1"></div><ToolbarBtn icon="fas fa-bold" isActive={activeStyles.bold} onClick={() => execCmd('bold')} /><ToolbarBtn icon="fas fa-italic" isActive={activeStyles.italic} onClick={() => execCmd('italic')} /><ToolbarBtn icon="fas fa-underline" isActive={activeStyles.underline} onClick={() => execCmd('underline')} /><div className="h-6 w-[1px] bg-[#3F3F46] mx-1"></div><ToolbarBtn icon="fas fa-align-left" isActive={activeStyles.justifyLeft} onClick={() => execCmd('justifyLeft')} /><ToolbarBtn icon="fas fa-align-center" isActive={activeStyles.justifyCenter} onClick={() => execCmd('justifyCenter')} /><ToolbarBtn icon="fas fa-align-right" isActive={activeStyles.justifyRight} onClick={() => execCmd('justifyRight')} /><div className="h-6 w-[1px] bg-[#3F3F46] mx-1"></div><button onMouseDown={(e) => { e.preventDefault(); imageInputRef.current?.click(); }} className="w-8 h-8 flex items-center justify-center rounded hover:bg-[#3F3F46] text-gray-300"><i className="far fa-image"></i></button><button onMouseDown={(e) => { e.preventDefault(); insertTable(); }} className="w-8 h-8 flex items-center justify-center rounded hover:bg-[#3F3F46] text-gray-300"><i className="fas fa-table"></i></button></div>
                <div className="flex-1 overflow-y-auto bg-[#0F0F12]" onClick={() => editorRef.current?.focus()}><div className="max-w-3xl mx-auto py-12 px-8 min-h-full"><div id="printable-area" ref={editorRef} contentEditable spellCheck={false} onBlur={saveNote} onKeyUp={updateActiveStates} onMouseUp={updateActiveStates} className="editor-content outline-none min-h-[800px] pb-40"></div></div></div>
            </div>
            <div className={`fixed right-0 top-0 h-screen w-full md:w-[400px] bg-[#18181B] border-l border-[#27272A] shadow-2xl transition-transform duration-300 z-[90] flex flex-col pt-14 ${isChatOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-[400px]'}`}><button onClick={() => setIsChatOpen(!isChatOpen)} className="absolute left-[-40px] top-20 w-10 h-12 bg-[#18181B] border-l border-t border-b border-[#27272A] rounded-l-xl flex items-center justify-center text-purple-500 shadow-[-5px_0_15px_rgba(0,0,0,0.3)]"><i className={`fas fa-chevron-${isChatOpen ? 'right' : 'left'}`}></i></button><div className="flex-1 overflow-y-auto p-4 flex flex-col space-y-4">{chatHistory.map((msg, idx) => (<div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}><div className={`text-sm p-3 rounded-lg max-w-[90%] relative group ${msg.role === 'model' ? 'bg-[#27272A] text-gray-300' : 'bg-purple-600 text-white'}`}>{msg.content}{msg.role === 'model' && <button onClick={() => handleInsertToEditor(msg.content)} className="absolute -right-8 top-0 w-6 h-6 bg-[#3F3F46] rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity text-xs" title="Nota Ekle"><i className="fas fa-plus"></i></button>}</div></div>))}{isChatLoading && (<div className="flex gap-3"><div className="bg-[#27272A] px-4 py-3 rounded-lg rounded-tl-none flex gap-1 items-center"><div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div><div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-75"></div><div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-150"></div></div></div>)}<div ref={chatBottomRef}></div></div><div className="p-4 border-t border-[#27272A] bg-[#18181B]"><div className="bg-[#27272A] rounded-xl p-2 border border-[#3F3F46] flex gap-2"><textarea value={chatInput} onChange={(e) => setChatInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleChatSend())} placeholder={t('ask_question')} className="flex-1 bg-transparent text-white text-sm resize-none outline-none h-10 p-1"></textarea><button onClick={handleChatSend} className="w-10 h-10 rounded-lg bg-purple-600 text-white flex items-center justify-center"><i className="fas fa-paper-plane"></i></button></div></div></div>
        </div>
    );
};

const ToolbarBtn: React.FC<{ icon: string, isActive: boolean, onClick: () => void }> = ({ icon, isActive, onClick }) => (<button onMouseDown={(e) => { e.preventDefault(); onClick(); }} className={`w-8 h-8 flex items-center justify-center rounded transition-all shrink-0 ${isActive ? 'bg-purple-600 text-white' : 'hover:bg-[#3F3F46] text-gray-300 hover:text-white'}`}><i className={icon}></i></button>);

export default Notes;
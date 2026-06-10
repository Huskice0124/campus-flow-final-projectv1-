import React, { useState } from "react";
import { 
  Plus, 
  Trash2, 
  FileText, 
  Sparkles, 
  BookOpen, 
  CheckCircle2, 
  RefreshCw, 
  HelpCircle, 
  Brain, 
  Award,
  AlertTriangle,
  Lightbulb,
  CheckCircle
} from "lucide-react";
import { StudyNote, TimetableEvent } from "../types";

interface NotesViewProps {
  notes: StudyNote[];
  timetable: TimetableEvent[];
  onAddNote: (note: StudyNote) => void;
  onUpdateNote: (id: string, updated: Partial<StudyNote>) => void;
  onDeleteNote: (id: string) => void;
}

// Compact, bulletproof rendering of basic Markdown formatting to avoid ESM bundler compatibility hazards
function MiniMarkdownRenderer({ text }: { text: string }) {
  if (!text) return null;
  
  const lines = text.split("\n");
  
  return (
    <div className="space-y-4 text-slate-300 text-sm leading-relaxed select-text font-sans">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        
        // Headers Level 3 or similar
        if (trimmed.startsWith("###")) {
          return (
            <h4 key={idx} className="text-sm font-bold text-slate-100 mt-4 pt-1 mb-1 font-display tracking-tight border-b border-slate-900 pb-1 flex items-center gap-1.5">
              <span className="w-1.5 h-3 bg-[#b2f32a] rounded-xs" />
              {trimmed.replace(/^###\s*/, "")}
            </h4>
          );
        }
        
        // Headers Level 2
        if (trimmed.startsWith("##")) {
          return (
            <h3 key={idx} className="text-base font-bold text-[#b2f32a] mt-5 mb-2 font-display">
              {trimmed.replace(/^##\s*/, "")}
            </h3>
          );
        }

        // Headers Level 1
        if (trimmed.startsWith("#")) {
          return (
            <h2 key={idx} className="text-lg font-black text-white mt-6 mb-3 font-display">
              {trimmed.replace(/^#\s*/, "")}
            </h2>
          );
        }

        // Bullets
        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          const content = trimmed.replace(/^[-*]\s*/, "");
          return (
            <li key={idx} className="list-disc list-inside ml-2.5 text-slate-300">
              {parseBoldItalic(content)}
            </li>
          );
        }

        // Quiz Question Callouts
        if (trimmed.startsWith("#### ⚠️")) {
          return (
            <div key={idx} className="p-3 bg-red-950/20 border border-red-500/15 rounded-xl text-red-300 text-xs mt-3 flex items-start gap-1.5 font-semibold">
              <span className="shrink-0">⚠️</span>
              <p>{trimmed.replace(/^#### ⚠️\s*/, "")}</p>
            </div>
          );
        }

        // Numbered list items
        if (/^\d+\./.test(trimmed)) {
          const match = trimmed.match(/^(\d+)\.\s*(.*)/);
          if (match) {
            return (
              <div key={idx} className="flex gap-2 pl-1 my-1">
                <span className="font-bold text-[#b2f32a] font-mono text-xs">{match[1]}.</span>
                <p className="flex-1 text-slate-300 text-sm">{parseBoldItalic(match[2])}</p>
              </div>
            );
          }
        }

        if (trimmed === "") {
          return <div key={idx} className="h-1" />;
        }

        return <p key={idx}>{parseBoldItalic(line)}</p>;
      })}
    </div>
  );
}

// Simple bold highlighting helper
function parseBoldItalic(str: string): React.ReactNode {
  // Regex to look for **bold** text
  const parts = str.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i} className="text-white font-bold">{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

export default function NotesView({
  notes,
  timetable,
  onAddNote,
  onUpdateNote,
  onDeleteNote
}: NotesViewProps) {
  const [activeNoteId, setActiveNoteId] = useState<string>(notes[0]?.id || "");
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCourseId, setNewCourseId] = useState("");

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Active Note details
  const activeNote = notes.find(n => n.id === activeNoteId);

  // Filter list helper
  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newNote: StudyNote = {
      id: "note-" + Date.now(),
      title: newTitle,
      content: "## " + newTitle + "\n請在此輸入筆記與學習備忘...\n",
      courseId: newCourseId || undefined,
      createdAt: new Date().toISOString()
    };

    onAddNote(newNote);
    setActiveNoteId(newNote.id);
    setShowAddModal(false);
    setNewTitle("");
    setNewCourseId("");
  };

  // Trigger server-side AI model computation
  const triggerAiModule = async (action: "summarize" | "quiz" | "optimize") => {
    if (!activeNote) return;
    if (!activeNote.content.trim()) {
      alert("請先輸入一些筆記內容才能供 AI 智慧學習整理。");
      return;
    }

    setAiLoading(true);
    setAiError(null);

    // Provide visual loader tag
    onUpdateNote(activeNote.id, { isAnalyzing: true });

    try {
      const response = await fetch("/api/notes/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          noteTitle: activeNote.title,
          noteContent: activeNote.content,
          action
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "AI 整合伺服器通訊錯誤");
      }

      if (action === "summarize") {
        onUpdateNote(activeNote.id, { aiSummary: data.result, isAnalyzing: false });
      } else if (action === "quiz") {
        onUpdateNote(activeNote.id, { aiQuiz: data.result, isAnalyzing: false });
      } else {
        // Optimize overrides content
        onUpdateNote(activeNote.id, { content: data.result, isAnalyzing: false });
      }
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || "發生未知錯誤。");
      onUpdateNote(activeNote.id, { isAnalyzing: false });
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6" id="notes-module-workspace">
      
      {/* Upper header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5 font-display">
            <Sparkles className="text-[#b2f32a] w-5.5 h-5.5" />
            AI 課堂筆記與複習特助
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            專為大學生設計的智慧學習筆記本。連動課程排班，並支援一鍵提取摘要、自主小考與文法梳理。
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#b2f32a] hover:bg-[#a1dc21] text-black font-extrabold rounded-xl text-xs transition z-10 self-start"
        >
          <Plus className="w-4 h-4 text-black font-extrabold" />
          開啟新筆記
        </button>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <form 
            onSubmit={handleCreateNote}
            className="bg-slate-900 border border-slate-800 max-w-md w-full rounded-2xl p-6 shadow-2xl space-y-4"
          >
            <div className="flex justify-between items-center pb-2 border-b border-slate-800/60">
              <h3 className="text-base font-bold text-white font-display">開闢新筆記本</h3>
              <button type="button" onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-400 block font-semibold">筆記主題名稱 *</label>
              <input
                type="text"
                required
                placeholder="例如：文學批評：解構主義方法論"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-400 block font-semibold">關聯對應課程 (選填)</label>
              <select
                value={newCourseId}
                onChange={(e) => setNewCourseId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none"
              >
                <option value="">-- 無關聯 (獨立一般筆記) --</option>
                {timetable.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="submit"
                className="flex-1 py-2 bg-[#b2f32a] text-black font-extrabold rounded-xl text-xs hover:bg-opacity-95"
              >
                建立筆記
              </button>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-5 py-2 bg-slate-800 text-slate-300 text-xs rounded-xl hover:bg-slate-700"
              >
                取消
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Main split work board */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-stretch">
        
        {/* Notes sidebar picker: Day/Category level */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4 lg:col-span-1 flex flex-col justify-between">
          <div className="space-y-3">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block font-mono select-none">Notes Archive</span>
            
            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
              {notes.map((n) => {
                const linkedCourse = timetable.find(c => c.id === n.courseId);
                const isActive = n.id === activeNoteId;

                return (
                  <div
                    key={n.id}
                    onClick={() => setActiveNoteId(n.id)}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                      isActive 
                        ? "bg-[#b2f32a]/10 border-[#b2f32a] text-white" 
                        : "bg-slate-950 border-slate-850 hover:border-slate-800 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <h4 className="text-xs font-bold line-clamp-1 mb-1">{n.title}</h4>
                    
                    <div className="flex items-center justify-between gap-1 text-[9px] text-slate-500 font-mono">
                      <span>{new Date(n.createdAt).toLocaleDateString()}</span>
                      {linkedCourse && (
                        <span className="text-blue-400 truncate max-w-[80px]">#{linkedCourse.name}</span>
                      )}
                    </div>
                  </div>
                );
              })}

              {notes.length === 0 && (
                <p className="text-center text-xs text-slate-500 py-6 select-none">無任何筆記存檔</p>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800/50 text-[10.5px] text-slate-500 leading-snug">
            雙擊筆記載入。整合系統會連動大學學期課程提供 AI 提問。
          </div>
        </div>

        {/* Note Rich Editor workspace: Middle 2 Columns */}
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-5">
          
          {/* Form left: Editing raw note body */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4 flex flex-col justify-between">
            {activeNote ? (
              <div className="space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-3 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2.5 pb-2 border-b border-slate-800/80">
                    <input
                      type="text"
                      value={activeNote.title}
                      onChange={(e) => onUpdateNote(activeNote.id, { title: e.target.value })}
                      className="text-sm md:text-base font-bold text-white bg-transparent border-none focus:outline-none flex-1 placeholder:text-slate-500"
                      placeholder="未命名筆記"
                    />

                    <button
                      onClick={() => {
                        if (confirm(`確定要刪除這篇筆記「${activeNote.title}」嗎？`)) {
                          onDeleteNote(activeNote.id);
                          // Select other note
                          const remaining = notes.filter(n => n.id !== activeNote.id);
                          if (remaining.length > 0) {
                            setActiveNoteId(remaining[0].id);
                          } else {
                            setActiveNoteId("");
                          }
                        }
                      }}
                      className="text-slate-500 hover:text-red-400 p-2 hover:bg-slate-800/50 rounded-lg shrink-0"
                      title="刪除筆記"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* TextArea Input */}
                  <textarea
                    value={activeNote.content}
                    onChange={(e) => onUpdateNote(activeNote.id, { content: e.target.value })}
                    className="w-full flex-1 min-h-[300px] bg-slate-950 border border-slate-850 p-4 rounded-xl text-slate-300 text-xs md:text-sm focus:outline-none focus:border-[#b2f32a] resize-none font-mono placeholder:text-slate-600 leading-relaxed"
                    placeholder="請在此輸入您的上課筆記內容... 支援 Markdown 符號"
                  />
                </div>

                <div className="text-[10px] text-slate-500 flex items-center gap-1.5 select-none pt-2.5">
                  <FileText className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    字數統計：{activeNote.content.length} 個字元。所有變更均自動暫存於本地狀態。
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-center py-20 text-slate-500">
                請點擊右上角新增，或由清單雙擊載入筆記本。
              </div>
            )}
          </div>

          {/* AI Helper Workspace: Form right */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4 flex flex-col justify-between">
            <div className="space-y-4 flex-1">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
                <h3 className="font-bold text-white text-xs md:text-sm flex items-center gap-1.5 font-display">
                  <Brain className="w-4 h-4 text-[#b2f32a]" />
                  AI 智慧複習特助面板
                </h3>

                <span className="text-[9px] text-[#b2f32a] bg-[#b2f32a]/10 px-2 py-0.5 rounded font-mono font-bold animate-pulse">
                  Gemini API v3.5-flash
                </span>
              </div>

              {/* Loader placeholder when doing AI work */}
              {(aiLoading || (activeNote && activeNote.isAnalyzing)) ? (
                <div className="text-center py-16 space-y-4">
                  <RefreshCw className="w-10 h-10 text-[#b2f32a] mx-auto animate-spin" />
                  <p className="text-xs text-slate-300 animate-pulse font-medium">
                    正在傳輸資料至 Gemini AI 解析並整合中，請稍候...
                  </p>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    預期在 2 秒內完成重點建構、自我檢測題產生或錯字排版優化。
                  </p>
                </div>
              ) : activeNote ? (
                <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
                  
                  {/* Operation Quick Buttons */}
                  <div className="grid grid-cols-3 gap-2.5">
                    <button
                      onClick={() => triggerAiModule("summarize")}
                      className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-center space-y-1 hover:border-[#b2f32a] group cursor-pointer transition"
                    >
                      <Sparkles className="w-5.5 h-5.5 text-[#b2f32a] mx-auto group-hover:scale-110 transition" />
                      <span className="text-[10px] font-bold text-slate-200 block">重點提取</span>
                    </button>

                    <button
                      onClick={() => triggerAiModule("quiz")}
                      className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-center space-y-1 hover:border-[#b2f32a] group cursor-pointer transition"
                    >
                      <HelpCircle className="w-5.5 h-5.5 text-blue-400 mx-auto group-hover:scale-110 transition" />
                      <span className="text-[10px] font-bold text-slate-200 block">自我測驗題</span>
                    </button>

                    <button
                      onClick={() => triggerAiModule("optimize")}
                      className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-center space-y-1 hover:border-[#b2f32a] group cursor-pointer transition"
                      title="糾正拼音錯字、段落語意結構化並覆寫"
                    >
                      <Award className="w-5.5 h-5.5 text-emerald-400 mx-auto group-hover:scale-110 transition" />
                      <span className="text-[10px] font-bold text-slate-200 block">排版與錯字矯正</span>
                    </button>
                  </div>

                  {aiError && (
                    <div className="p-3.5 bg-red-950/20 border border-red-500/20 text-red-400 rounded-xl text-xs flex gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <div>
                        <span className="font-bold">AI 服務處置錯誤：</span>
                        <p className="mt-1 leading-normal text-[11px]">{aiError}</p>
                        <p className="mt-2 text-slate-500 text-[10px]">請確認您在 Settings - Secrets Panel 已正確設置您的 GEMINI_API_KEY 登錄。</p>
                      </div>
                    </div>
                  )}

                  {/* AI Results Output Container */}
                  <div className="space-y-4 pt-2 border-t border-slate-800/50">
                    
                    {/* Render Summary Block if exists */}
                    {activeNote.aiSummary && (
                      <div className="p-4 bg-slate-950/50 border border-slate-850 rounded-xl space-y-1.5 shadow-sm">
                        <span className="text-[10px] text-yellow-400 font-bold tracking-wider uppercase block font-mono flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" />
                          LATEST REVISIONAL SUMMARY (AI 生成)
                        </span>
                        <MiniMarkdownRenderer text={activeNote.aiSummary} />
                      </div>
                    )}

                    {/* Render Quiz block if exists */}
                    {activeNote.aiQuiz && (
                      <div className="p-4 bg-slate-900/60 border border-slate-850 rounded-xl space-y-1.5 shadow-sm">
                        <span className="text-[10px] text-blue-400 font-bold tracking-wider uppercase block font-mono flex items-center gap-1">
                          <Brain className="w-3.5 h-3.5" />
                          GENERATED ASSESSMENT QUIZZES (AI 自我檢測題目)
                        </span>
                        <MiniMarkdownRenderer text={activeNote.aiQuiz} />
                      </div>
                    )}

                    {/* Default insight block if empty */}
                    {!activeNote.aiSummary && !activeNote.aiQuiz && (
                      <div className="p-10 text-center text-slate-550 border border-dashed border-slate-800/80 rounded-xl select-none">
                        <Lightbulb className="w-8 h-8 text-slate-700 mx-auto mb-2" />
                        <span className="text-xs font-bold text-slate-500 block">AI 智慧學習尚未運作</span>
                        <p className="text-[11px] text-slate-600 mt-1.5 max-w-[200px] mx-auto leading-relaxed">
                          請於上方點選所需智庫按鈕。AI 將針對左側所載論文或課堂筆記產出針對性重點整理及期末小考題目。
                        </p>
                      </div>
                    )}
                  </div>

                </div>
              ) : (
                <div className="text-center py-20 text-slate-550">
                  無可用筆記。
                </div>
              )}
            </div>
            
            <div className="bg-slate-950 p-3.5 border border-slate-850 rounded-xl text-[11px] text-slate-500 select-none">
              <span className="font-bold text-slate-300 block">📚 學程複習整合點</span>
              雙向同步iOS行事曆討論會在星期三和星期五，您可以在讀完書後利用 Gemini flash 輕鬆模擬考試複習，學業效率不漏接。
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}

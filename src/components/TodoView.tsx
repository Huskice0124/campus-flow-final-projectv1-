import React, { useState } from "react";
import { 
  CheckSquare, 
  Plus, 
  Trash2, 
  Calendar, 
  Tag, 
  AlertTriangle, 
  Bookmark, 
  Info,
  SlidersHorizontal,
  FolderSync
} from "lucide-react";
import { TaskItem } from "../types";

interface TodoViewProps {
  tasks: TaskItem[];
  onToggleTask: (id: string) => void;
  onAddTask: (task: Omit<TaskItem, "id">) => void;
  onDeleteTask: (id: string) => void;
}

export default function TodoView({
  tasks,
  onToggleTask,
  onAddTask,
  onDeleteTask
}: TodoViewProps) {
  // Filters configuration
  const [filter, setFilter] = useState<"all" | "pending" | "completed" | "high" | "today">("all");
  
  // New task form fields
  const [newTitle, setNewTitle] = useState("");
  const [newRemarks, setNewRemarks] = useState("");
  const [newDueDate, setNewDueDate] = useState("2026-05-22"); // Default to anchor date
  const [newPriority, setNewPriority] = useState<"high" | "medium" | "low">("medium");
  const [newSync, setNewSync] = useState(true);

  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    onAddTask({
      title: newTitle,
      completed: false,
      dueDate: newDueDate,
      priority: newPriority,
      remarks: newRemarks || undefined,
      syncToCalendar: newSync
    });

    // Reset Form
    setNewTitle("");
    setNewRemarks("");
    setNewDueDate("2026-05-22");
    setNewPriority("medium");
    setNewSync(true);
  };

  // Compute tasks view based on filters
  const filteredTasks = tasks.filter(t => {
    if (filter === "pending") return !t.completed;
    if (filter === "completed") return t.completed;
    if (filter === "high") return t.priority === "high" && !t.completed;
    if (filter === "today") return t.dueDate === "2026-05-22";
    return true; // "all"
  });

  return (
    <div className="space-y-6" id="todo-workspace">
      
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5 font-display">
          <CheckSquare className="text-[#b2f32a] w-6 h-6" />
          任務與待辦管理系統
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          建立學業與生活目標。設定有截止日期的待辦事項，自動無縫串接並顯示於今日行事曆中。
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Card Left: Add Task form */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm self-start space-y-4">
          <h3 className="font-bold text-white text-base flex items-center gap-2 font-display">
            <Plus className="w-4 h-4 text-[#b2f32a]" />
            建立全新待辦事項
          </h3>

          <form onSubmit={handleCreateTask} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs text-slate-400 block font-semibold">任務名稱 *</label>
              <input
                type="text"
                required
                placeholder="例如：完成第九組作業並上傳學術平台..."
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.1 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#b2f32a]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-400 block font-semibold">詳細備註或子任務 (選填)</label>
              <textarea
                rows={3}
                placeholder="輸入小組分工、文獻頁碼、簡報負責範圍..."
                value={newRemarks}
                onChange={(e) => setNewRemarks(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#b2f32a] resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-slate-400 block font-semibold">預計截止日 *</label>
                <input
                  type="date"
                  required
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-[#b2f32a] font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 block font-semibold">專注優先級</label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-[#b2f32a]"
                >
                  <option value="high">🔴 高優先度</option>
                  <option value="medium">🟡 中等優先</option>
                  <option value="low">🟢 低優先度</option>
                </select>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-slate-200 flex items-center gap-1">
                  <FolderSync className="w-3.5 h-3.5 text-[#b2f32a]" />
                  同步至行事曆
                </span>
                <span className="text-[10px] text-slate-500 block">自動連動於對應日期行程中</span>
              </div>
              <input
                type="checkbox"
                checked={newSync}
                onChange={(e) => setNewSync(e.target.checked)}
                className="w-4.5 h-4.5 accent-[#b2f32a] cursor-pointer"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#b2f32a] hover:bg-[#a1dc21] text-black font-extrabold rounded-xl text-xs transition-transform active:scale-98"
            >
              確認排程並儲存待辦
            </button>
          </form>
        </div>

        {/* Column Right: Tasks List Workspace */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            
            {/* Filter buttons control bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800/60">
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setFilter("all")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold select-none transition-colors ${
                    filter === "all" ? "bg-[#b2f32a] text-black" : "bg-slate-950 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  全部任務 ({tasks.length})
                </button>
                <button
                  onClick={() => setFilter("pending")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold select-none transition-colors ${
                    filter === "pending" ? "bg-[#b2f32a] text-black" : "bg-slate-950 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  未完成 ({tasks.filter(t => !t.completed).length})
                </button>
                <button
                  onClick={() => setFilter("completed")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold select-none transition-colors ${
                    filter === "completed" ? "bg-[#b2f32a] text-black" : "bg-slate-950 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  已搞定
                </button>
                <button
                  onClick={() => setFilter("high")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold select-none transition-colors ${
                    filter === "high" ? "bg-red-500/10 border border-red-500/20 text-red-400" : "bg-slate-950 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  🔴 高急迫
                </button>
                <button
                  onClick={() => setFilter("today")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold select-none transition-colors relative ${
                    filter === "today" ? "bg-blue-600/10 border border-blue-500/25 text-blue-300" : "bg-slate-950 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  今天截止 (5/22)
                </button>
              </div>

              <span className="text-[11px] text-slate-500 font-mono flex items-center gap-1 select-none">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                篩選過濾中
              </span>
            </div>

            {/* Simulated Tasks Map */}
            <div className="space-y-3">
              {filteredTasks.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-sm">
                  沒有符合當前過濾條件的待辦事項。去喝杯咖啡或新增任務吧！
                </div>
              ) : (
                filteredTasks.map((t) => {
                  const isExpanded = expandedTaskId === t.id;
                  return (
                    <div
                      key={t.id}
                      className={`p-4 bg-slate-950 border rounded-xl transition-all relative group ${
                        t.completed 
                          ? "border-slate-900/60 opacity-60" 
                          : t.priority === "high" 
                            ? "border-red-950/80 hover:border-red-800 bg-red-950/5" 
                            : "border-slate-850 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {/* Custom Large Checkbox */}
                        <button
                          type="button"
                          onClick={() => onToggleTask(t.id)}
                          className={`w-5.5 h-5.5 rounded-md border flex items-center justify-center transition-all cursor-pointer shrink-0 mt-0.5 ${
                            t.completed
                              ? "bg-[#b2f32a] border-[#b2f32a]"
                              : "border-slate-700 hover:border-[#b2f32a] bg-slate-900"
                          }`}
                        >
                          {t.completed && (
                            <span className="text-black font-extrabold text-xs">✓</span>
                          )}
                        </button>

                        <div className="flex-1" onClick={() => setExpandedTaskId(isExpanded ? null : t.id)}>
                          <div className="space-y-1 cursor-pointer">
                            <h4 className={`text-sm md:text-base font-bold select-text ${
                              t.completed ? "line-through text-slate-500 font-medium" : "text-slate-100"
                            }`}>
                              {t.title}
                            </h4>
                            
                            <div className="flex flex-wrap items-center gap-2 text-[10.5px] text-slate-400">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3 text-slate-500" />
                                <span className={t.dueDate === "2026-05-22" && !t.completed ? "text-red-400 font-bold" : ""}>
                                  截止日期：{t.dueDate} {t.dueDate === "2026-05-22" ? "(今天)" : ""}
                                </span>
                              </span>
                              
                              <span className="text-slate-600">|</span>

                              {t.syncToCalendar && (
                                <span className="text-blue-400 font-semibold flex items-center gap-0.5">
                                  <FolderSync className="w-2.5 h-2.5" /> 已自動派送至課表
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Remarks / Details box (Collapsible) */}
                          {(isExpanded || t.remarks) && (
                            <div className={`mt-3 p-3 bg-slate-900/60 rounded-lg text-slate-400 text-xs leading-relaxed space-y-1.5 border border-slate-850 ${!isExpanded ? "line-clamp-2 cursor-pointer" : ""}`}>
                              <span className="font-bold text-slate-300 block">備忘細節：</span>
                              <p className="select-text whitespace-pre-wrap">{t.remarks || "無額外註記備註。"}</p>
                            </div>
                          )}
                        </div>

                        {/* Right side operations */}
                        <div className="flex items-center gap-2 shrink-0 self-start">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                            t.priority === "high" 
                              ? "bg-red-500/15 text-red-400 border border-red-500/20" 
                              : t.priority === "medium"
                                ? "bg-amber-500/10 text-amber-300 border border-amber-500/15"
                                : "bg-emerald-500/10 text-emerald-300 border border-emerald-500/15"
                          }`}>
                            {t.priority === "high" ? "急迫" : t.priority === "medium" ? "中等" : "低常規"}
                          </span>

                          <button
                            onClick={() => {
                              if (confirm(`確定要刪除「${t.title}」此項代辦事項嗎？`)) {
                                onDeleteTask(t.id);
                              }
                            }}
                            className="bg-slate-900 hover:bg-slate-800 text-slate-500 hover:text-red-400 p-2 rounded-lg transition-colors shrink-0 opacity-0 group-hover:opacity-100"
                            title="刪除任務"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Integration notification footer */}
            <div className="p-3.5 bg-slate-950 border border-slate-850 rounded-xl text-xs text-slate-500 leading-relaxed flex items-start gap-2 select-none">
              <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <span>
                大學生核心提示：每當您在這裡「新增勾選同步」或「完成/重設」任務時，行程表上對應大限標籤會立即連動。不需重複打字、跨平台切換記帳！
              </span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}

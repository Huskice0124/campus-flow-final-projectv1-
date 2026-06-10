import React, { useState } from "react";
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Plus, 
  Trash2, 
  Layers, 
  CheckSquare, 
  Award,
  BookOpen,
  CalendarDays,
  FileText
} from "lucide-react";
import { TimetableEvent, TaskItem, ShiftItem, WeeklyGoal } from "../types";

interface TimetableViewProps {
  timetable: TimetableEvent[];
  tasks: TaskItem[];
  shifts: ShiftItem[];
  goals: WeeklyGoal[];
  onAddCourse: (course: TimetableEvent) => void;
  onDeleteCourse: (id: string) => void;
  onToggleGoal: (id: string) => void;
  onAddGoal: (text: string) => void;
  onDeleteGoal: (id: string) => void;
  iosSynced: boolean;
}

const DAYS_OF_WEEK = [
  { value: 1, label: "週一 (Mon)" },
  { value: 2, label: "週二 (Tue)" },
  { value: 3, label: "週三 (Wed)" },
  { value: 4, label: "週四 (Thu)" },
  { value: 5, label: "週五 (Fri)" },
  { value: 6, label: "週六 (Sat)" },
  { value: 7, label: "週日 (Sun)" },
];

export default function TimetableView({
  timetable,
  tasks,
  shifts,
  goals,
  onAddCourse,
  onDeleteCourse,
  onToggleGoal,
  onAddGoal,
  onDeleteGoal,
  iosSynced
}: TimetableViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<"grid" | "list" | "weekly-plan">("grid");
  const [showAddCourseModal, setShowAddCourseModal] = useState(false);
  const [newCourseName, setNewCourseName] = useState("");
  const [newClassroom, setNewClassroom] = useState("");
  const [newDayOfWeek, setNewDayOfWeek] = useState(1);
  const [newStartTime, setNewStartTime] = useState("10:00");
  const [newEndTime, setNewEndTime] = useState("12:00");
  const [newIsCompulsory, setNewIsCompulsory] = useState(true);
  const [newTeacher, setNewTeacher] = useState("");
  const [newColor, setNewColor] = useState("bg-blue-600/20 border-blue-500 text-blue-300");

  const [newGoalText, setNewGoalText] = useState("");

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseName.trim() || !newClassroom.trim()) return;

    const course: TimetableEvent = {
      id: "course-" + Date.now(),
      name: newCourseName,
      classroom: newClassroom,
      dayOfWeek: Number(newDayOfWeek),
      startTime: newStartTime,
      endTime: newEndTime,
      color: newColor,
      isCompulsory: newIsCompulsory,
      teacher: newTeacher || undefined
    };

    onAddCourse(course);
    setShowAddCourseModal(false);
    // Reset Form
    setNewCourseName("");
    setNewClassroom("");
    setNewTeacher("");
  };

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalText.trim()) return;
    onAddGoal(newGoalText);
    setNewGoalText("");
  };

  // Preset Course Styling Options
  const COLOR_OPTIONS = [
    { value: "bg-blue-600/20 border-blue-500 text-blue-300", label: "科技藍 (預設)" },
    { value: "bg-emerald-600/20 border-emerald-500 text-emerald-300", label: "清新綠" },
    { value: "bg-amber-600/20 border-amber-500 text-amber-300", label: "活力橘" },
    { value: "bg-purple-600/20 border-purple-500 text-purple-300", label: "優雅紫" },
    { value: "bg-rose-600/20 border-rose-500 text-rose-300", label: "熱情紅" },
  ];

  // Map elements on the weekly schedule
  // Grid hours helper (from 08:00 to 22:00)
  const HOURS = Array.from({ length: 15 }, (_, i) => {
    const h = 8 + i;
    return `${h.toString().padStart(2, "0")}:00`;
  });

  // Calculate top of course item in % or index
  const getEventTimePosition = (startTimeStr: string, endTimeStr: string) => {
    const timeToMinutes = (t: string) => {
      const [h, m] = t.split(":").map(Number);
      return h * 60 + m;
    };
    const startM = timeToMinutes(startTimeStr);
    const endM = timeToMinutes(endTimeStr);
    const gridStartM = 8 * 60; // Grid starts at 08h
    const gridEndM = 23 * 60;   // Grid ends at 23h
    const totalMinutes = gridEndM - gridStartM;

    const top = ((startM - gridStartM) / totalMinutes) * 100;
    const height = ((endM - startM) / totalMinutes) * 100;

    return { 
      top: `${Math.max(0, top)}%`, 
      height: `${Math.max(5, height)}%` 
    };
  };

  // Convert tasks to schedule display
  // Deadlines are treated as events on their due dates (due date translated to day of week back-calculated)
  // Let's anchor of week: 2026-05-22 is Friday (Day 5).
  // Thus 2026-05-18 = Mon (1), 05-19 = Tue (2), 05-20 = Wed (3), 05-21 = Thu (4), 05-22 = Fri (5), 05-23 = Sat (6), 05-24 = Sun (7)
  const getDayOfWeekFromDate = (dateStr: string): number => {
    if (dateStr === "2026-05-18") return 1;
    if (dateStr === "2026-05-19") return 2;
    if (dateStr === "2026-05-20") return 3;
    if (dateStr === "2026-05-21") return 4;
    if (dateStr === "2026-05-22") return 5;
    if (dateStr === "2026-05-23") return 6;
    if (dateStr === "2026-05-24") return 7;
    // fallback or outside current anchor week: guess using real JS date
    const d = new Date(dateStr);
    const day = d.getDay(); // 0 is Sun, 1 is Mon
    return day === 0 ? 7 : day;
  };

  // Events of mock iOS sync (12:30-13:30 Friday and 18:30-19:30 Wednesday)
  const simulatedIosEvents = iosSynced ? [
    {
      id: "ios-evt-1",
      name: "與小組成員討論需求分析報告",
      classroom: "iOS 聯絡會 / 遠端討論",
      dayOfWeek: 5, // Friday
      startTime: "12:30",
      endTime: "13:30",
      color: "bg-orange-500/10 border-orange-500/85 text-orange-300",
      isCompulsory: false,
      teacher: "林昭妤等"
    },
    {
      id: "ios-evt-2",
      name: "通識分組討論（經濟學）",
      classroom: "iOS：討論會",
      dayOfWeek: 3, // Wednesday
      startTime: "18:30",
      endTime: "19:30",
      color: "bg-orange-500/10 border-orange-500/85 text-orange-300",
      isCompulsory: false,
      teacher: "組員"
    }
  ] : [];

  return (
    <div className="space-y-6" id="timetable-dashboard">
      
      {/* Title section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5 font-display">
            <CalendarDays className="text-[#b2f32a] w-6 h-6" />
            課表與行事曆整合系統
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            智慧學期課表、自動連動打工排班時段，並支援跨模組 To-Do 重點資訊展示。
          </p>
        </div>

        <button
          onClick={() => setShowAddCourseModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#b2f32a] hover:bg-[#a1dc21] text-black font-extrabold rounded-xl text-xs transition-colors self-start sm:self-center"
        >
          <Plus className="w-4 h-4 text-black font-extrabold" />
          自訂新增課程
        </button>
      </div>

      {/* Tabs Menu */}
      <div className="border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex gap-1">
          <button
            onClick={() => setActiveSubTab("grid")}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-all ${
              activeSubTab === "grid" 
                ? "border-[#b2f32a] text-[#b2f32a]" 
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            週課表行事曆總覽
          </button>
          <button
            onClick={() => setActiveSubTab("list")}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-all ${
              activeSubTab === "list" 
                ? "border-[#b2f32a] text-[#b2f32a]" 
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            本學期課程清單 ({timetable.length})
          </button>
          <button
            onClick={() => setActiveSubTab("weekly-plan")}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-all ${
              activeSubTab === "weekly-plan" 
                ? "border-[#b2f32a] text-[#b2f32a]" 
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            Weekly Plan (每週計畫看板)
          </button>
        </div>
        
        <span className="text-xs text-slate-500 font-mono hidden md:inline">
          錨定週：2026-05-18 至 2026-05-24
        </span>
      </div>

      {/* SUB-TAB 1: HIGH CONTRAST GRID MATRIX */}
      {activeSubTab === "grid" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          {/* Calendar top alerts */}
          <div className="p-4 bg-slate-950/80 border-b border-slate-800/80 flex flex-wrap gap-4 items-center justify-between text-xs text-slate-400">
            <div className="flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-blue-500" />課堂事件</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-[#b2f32a]" />打工排班</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-orange-500" />iOS 行事曆邀約</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-red-500" />待辦任務大限</span>
            </div>
            <div className="text-slate-500">
              提示：雙擊行事曆事件欄可隨時查看詳情。
            </div>
          </div>

          <div className="overflow-x-auto">
            {/* The weekly table layout */}
            <div className="min-w-[850px] relative flex">
              
              {/* Sidebar Hours Indicator */}
              <div className="w-20 flex-none bg-slate-950 border-r border-slate-800/80 text-center select-none pt-12">
                {HOURS.map((hour, i) => (
                  <div 
                    key={i} 
                    className="h-16 text-[10px] text-slate-500 font-mono font-medium flex items-center justify-center border-b border-slate-800/30"
                  >
                    {hour}
                  </div>
                ))}
              </div>

              {/* Grid Column days */}
              <div className="flex-1 grid grid-cols-7 divide-x divide-slate-850">
                {DAYS_OF_WEEK.map((day) => {
                  // Get day curriculum courses
                  const dayCourses = timetable.filter(c => c.dayOfWeek === day.value);

                  // Get day shifts
                  const dayShifts = shifts.filter(s => getDayOfWeekFromDate(s.date) === day.value);

                  // Get day iOS events
                  const dayIosEvents = simulatedIosEvents.filter(e => e.dayOfWeek === day.value);

                  // Get day To-Do list deadlines
                  const dayTasks = tasks.filter(t => !t.completed && getDayOfWeekFromDate(t.dueDate) === day.value && t.syncToCalendar);

                  return (
                    <div key={day.value} className="relative min-h-[960px] pb-4 group">
                      {/* Column Header Day */}
                      <div className="h-12 bg-slate-950/80 border-b border-slate-800/80 text-center flex flex-col justify-center sticky top-0 z-10 px-1">
                        <span className="text-xs font-bold text-slate-100 font-display">{day.label}</span>
                        {dayTasks.length > 0 && (
                          <span className="mx-auto mt-1 px-1.5 py-0.2 rounded-full bg-red-500/20 text-red-400 font-bold text-[9px] border border-red-500/30">
                            {dayTasks.length} 任務
                          </span>
                        )}
                      </div>

                      {/* Hourly Background cells mock */}
                      <div className="absolute inset-0 pt-12 pointer-events-none select-none">
                        {HOURS.map((_, idx) => (
                          <div key={idx} className="h-16 border-b border-slate-800/30" />
                        ))}
                      </div>

                      {/* Course events mapping */}
                      <div className="absolute inset-x-1.5 pt-12 top-0 bottom-0 pointer-events-auto">
                        
                        {/* Courses */}
                        {dayCourses.map((c) => {
                          const pos = getEventTimePosition(c.startTime, c.endTime);
                          return (
                            <div
                              key={c.id}
                              style={{ top: pos.top, height: pos.height }}
                              className={`absolute inset-x-0.5 rounded-xl border p-2.5 overflow-hidden flex flex-col justify-between shadow-sm hover:scale-[1.02] hover:z-20 transition-all ${c.color}`}
                            >
                              <div className="space-y-1">
                                <div className="flex items-center justify-between">
                                  <span className="px-1.5 py-0.2 bg-slate-900/60 rounded text-[9px] font-bold">
                                    {c.isCompulsory ? "必修" : "選修"}
                                  </span>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (confirm(`確定要刪除課程「${c.name}」嗎？`)) {
                                        onDeleteCourse(c.id);
                                      }
                                    }}
                                    className="text-slate-400 hover:text-red-400 p-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                                <h5 className="font-bold text-[11px] md:text-xs leading-snug line-clamp-3 text-slate-100">
                                  {c.name}
                                </h5>
                              </div>
                              
                              <div className="text-[10px] space-y-0.5 text-slate-400 mt-1">
                                <div className="flex items-center gap-1">
                                  <Clock className="w-2.5 h-2.5 text-slate-500 shrink-0" />
                                  <span>{c.startTime}-{c.endTime}</span>
                                </div>
                                <div className="flex items-center gap-1 line-clamp-1">
                                  <MapPin className="w-2.5 h-2.5 text-slate-500 shrink-0" />
                                  <span>{c.classroom}</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}

                        {/* Shifts */}
                        {dayShifts.map((s) => {
                          const pos = getEventTimePosition(s.startTime, s.endTime);
                          return (
                            <div
                              key={s.id}
                              style={{ top: pos.top, height: pos.height }}
                              className="absolute inset-x-0.5 rounded-xl border border-[#b2f32a] bg-[#b2f32a]/10 p-2.5 overflow-hidden flex flex-col justify-between shadow transition-all hover:scale-[1.02] hover:z-20 text-slate-100"
                            >
                              <div className="space-y-1">
                                <span className="px-2 py-0.5 bg-slate-950/80 text-[#b2f32a] rounded text-[9px] font-bold">
                                  💼 工讀值班
                                </span>
                                <h5 className="font-bold text-[11px] md:text-xs leading-snug line-clamp-2 text-[#b2f32a]">
                                  {s.jobName}
                                </h5>
                              </div>

                              <div className="text-[10px] text-slate-300 mt-1">
                                <div className="font-semibold text-white">${s.hourlyWage}/hr</div>
                                <div className="flex items-center gap-0.5 mt-0.5 line-clamp-1">
                                  <Clock className="w-2.5 h-2.5 text-slate-400 shrink-0" />
                                  <span>{s.startTime}-{s.endTime}</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}

                        {/* iOS Events */}
                        {dayIosEvents.map((evt) => {
                          const pos = getEventTimePosition(evt.startTime, evt.endTime);
                          return (
                            <div
                              key={evt.id}
                              style={{ top: pos.top, height: pos.height }}
                              className={`absolute inset-x-0.5 rounded-xl border p-2.5 overflow-hidden flex flex-col justify-between shadow transition-all hover:scale-[1.02] hover:z-20 ${evt.color}`}
                            >
                              <div className="space-y-1">
                                <span className="px-2 py-0.5 bg-orange-950 text-orange-400 rounded text-[9px] font-bold">
                                  iOS 行事曆
                                </span>
                                <h5 className="font-bold text-[11.5px] leading-snug text-slate-200 line-clamp-2">
                                  {evt.name}
                                </h5>
                              </div>

                              <div className="text-[10px] text-slate-400">
                                <div>{evt.startTime} - {evt.endTime}</div>
                                <div className="line-clamp-1 text-slate-500 mt-0.5">{evt.classroom}</div>
                              </div>
                            </div>
                          );
                        })}

                        {/* Due Tasks display as lists at bottom or on actual times */}
                        {dayTasks.map((t, tIdx) => {
                          // Display near 21:00 or 22:00 at the bottom for easy task tracking
                          const taskStart = "20:00";
                          const taskEnd = "21:30";
                          const offsetPercent = tIdx * 10;
                          const pos = getEventTimePosition(taskStart, taskEnd);

                          return (
                            <div
                              key={t.id}
                              style={{ 
                                top: `calc(${pos.top} + ${offsetPercent}px)`, 
                                height: "55px" 
                              }}
                              className="absolute inset-x-1 rounded-xl bg-red-950/80 border border-red-500/40 p-2 overflow-hidden flex flex-col justify-between shadow hover:z-30 transition-all hover:scale-[1.03]"
                              title={t.title}
                            >
                              <div className="flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                                <span className="text-[9px] text-red-300 font-bold">待辦大限</span>
                              </div>
                              <p className="text-[10.5px] font-semibold text-slate-200 line-clamp-1">
                                {t.title}
                              </p>
                            </div>
                          );
                        })}

                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: LIST VIEW FOR COURSES */}
      {activeSubTab === "list" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
          <h3 className="font-bold text-white text-base mb-4 font-display">本學期自訂課程明細</h3>
          
          {timetable.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              無自訂本學期課程，點擊右上角新增課堂吧！
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {timetable.map((c) => (
                <div key={c.id} className="p-4 bg-slate-950 border border-slate-800/80 rounded-xl relative group flex justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        c.isCompulsory ? "bg-blue-900/40 text-blue-300 border border-blue-800" : "bg-purple-900/40 text-purple-300 border border-purple-800"
                      }`}>
                        {c.isCompulsory ? "必修課" : "選修課"}
                      </span>
                      <span className="text-xs text-slate-500">星期 {c.dayOfWeek} 上課</span>
                    </div>

                    <h4 className="font-bold text-slate-100 text-sm md:text-base">{c.name}</h4>
                    
                    <div className="text-xs text-slate-400 space-y-1">
                      <p className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        <span>時間：{c.startTime} 至 {c.endTime}</span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-500" />
                        <span>教室：{c.classroom}</span>
                      </p>
                      {c.teacher && (
                        <p className="flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-slate-500" />
                          <span>授課老師：{c.teacher}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      if (confirm(`確定要刪除課程「${c.name}」嗎？`)) {
                        onDeleteCourse(c.id);
                      }
                    }}
                    className="self-start text-slate-500 hover:text-red-400 p-2 bg-slate-900 hover:bg-slate-850 rounded-xl transition-colors shrink-0"
                    title="刪除課程"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 3: WEEKLY PLAN (每週計畫看板) */}
      {activeSubTab === "weekly-plan" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Card Left: Goals management */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
            <div>
              <h3 className="font-bold text-white text-base flex items-center gap-2 font-display">
                <Award className="w-5 h-5 text-emerald-400" />
                本週讀書與工作前瞻重點
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                制定每週具體要點，自我督促。隨時勾選已達成事項，同步累積進度條。
              </p>
            </div>

            {/* Form for adding goals */}
            <form onSubmit={handleCreateGoal} className="flex gap-2.5">
              <input
                type="text"
                required
                placeholder="新增一項本週大綱/核心讀書目標..."
                value={newGoalText}
                onChange={(e) => setNewGoalText(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#b2f32a]"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#b2f32a] text-black font-extrabold rounded-xl text-xs hover:bg-[#a1dc21] active:scale-95 transition-all"
              >
                新增目標
              </button>
            </form>

            {/* List Goals list */}
            <div className="space-y-2.5 pt-2">
              {goals.map((g) => (
                <div 
                  key={g.id}
                  className="p-4 bg-slate-950 border border-slate-850 rounded-xl flex items-center justify-between gap-3 group"
                >
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleGoal(g.id)}
                      className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${
                        g.completed
                          ? "bg-emerald-500 border-emerald-500 text-black"
                          : "border-slate-700 hover:border-[#b2f32a] hover:bg-slate-900"
                      }`}
                    >
                      {g.completed && <span className="font-extrabold text-xs">✓</span>}
                    </button>
                    <span className={`text-sm ${g.completed ? "line-through text-slate-500 font-medium" : "text-slate-100 font-medium"}`}>
                      {g.text}
                    </span>
                  </div>

                  <button
                    onClick={() => onDeleteGoal(g.id)}
                    className="text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 p-1 bg-slate-900 hover:bg-slate-850 rounded-lg transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {goals.length === 0 && (
                <p className="text-center text-xs text-slate-500 py-6">本週尚未訂立任何大綱。設定一些大目標讓自己維持動力吧！</p>
              )}
            </div>
          </div>

          {/* Right Card: Dynamic Weekly Summary Insights */}
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
              <h4 className="font-bold text-white text-sm flex items-center gap-1.5 font-display">
                <FileText className="w-4 h-4 text-blue-400" />
                每週進度統合亮點
              </h4>

              <div className="space-y-4 pt-1.5 text-xs text-slate-400 leading-relaxed">
                <div>
                  <span className="text-slate-200 font-bold block mb-1">📅 課表本週統計：</span>
                  本週總共有 <span className="text-[#b2f32a] font-semibold font-mono">{timetable.length}</span> 門課堂。
                  其中包含 <span className="text-blue-400 font-semibold">{timetable.filter(c => c.isCompulsory).length}</span> 門必修與 <span className="text-purple-400 font-semibold">{timetable.filter(c => !c.isCompulsory).length}</span> 門選修。
                </div>

                <div>
                  <span className="text-slate-200 font-bold block mb-1">⏱️ 打工排程提醒：</span>
                  本週打工排課段落皆已標記在週行事曆中，方便您錯開報告小組討論。有重疊時可點擊「iOS 行事曆」來與林昭妤核准。
                </div>

                <div className="bg-slate-950 p-3.5 border border-slate-850 rounded-xl space-y-1">
                  <span className="font-bold text-slate-100 block">📊 跨區功能提示：</span>
                  設定有主動連動的 To-Do List（例如修訂第九組作業），將依據 DUE DATE 截止日在「週行事曆網格」精準落座。落座時間模擬為該晚 20:00 - 21:30。
                </div>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* MAIN ADD COURSE MODAL */}
      {showAddCourseModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <form 
            onSubmit={handleCreateCourse} 
            className="bg-slate-900 border border-slate-800 max-w-lg w-full rounded-2xl p-6 shadow-2xl space-y-4"
          >
            <div className="flex justify-between items-center pb-2 border-b border-slate-800/80">
              <h3 className="text-lg font-bold text-white font-display">自訂新增課程事件</h3>
              <button 
                type="button" 
                onClick={() => setShowAddCourseModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs text-slate-400 block font-semibold">課程名稱 *</label>
                <input
                  type="text"
                  required
                  placeholder="例如：文學批評與理論、計算機概論"
                  value={newCourseName}
                  onChange={(e) => setNewCourseName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-100 focus:outline-none focus:border-[#b2f32a]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 block font-semibold">授課教室地理地點 *</label>
                <input
                  type="text"
                  required
                  placeholder="例如：綜合大樓 302 教室"
                  value={newClassroom}
                  onChange={(e) => setNewClassroom(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-100 focus:outline-none focus:border-[#b2f32a]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 block font-semibold">授課老師 (選填)</label>
                <input
                  type="text"
                  placeholder="陳教授"
                  value={newTeacher}
                  onChange={(e) => setNewTeacher(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-100 focus:outline-none focus:border-[#b2f32a]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 block font-semibold">上課日 (週)</label>
                <select
                  value={newDayOfWeek}
                  onChange={(e) => setNewDayOfWeek(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-[#b2f32a]"
                >
                  {DAYS_OF_WEEK.map((d) => (
                    <option key={d.value} value={d.value}>{d.label}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 block font-semibold">課程類別</label>
                <div className="flex gap-4 pt-1.5">
                  <label className="flex items-center gap-1.5 text-xs text-slate-200 cursor-pointer">
                    <input
                      type="radio"
                      checked={newIsCompulsory}
                      onChange={() => setNewIsCompulsory(true)}
                      className="accent-[#b2f32a]"
                    />
                    必修課程
                  </label>
                  <label className="flex items-center gap-1.5 text-xs text-slate-200 cursor-pointer">
                    <input
                      type="radio"
                      checked={!newIsCompulsory}
                      onChange={() => setNewIsCompulsory(false)}
                      className="accent-[#b2f32a]"
                    />
                    選修課程
                  </label>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 block font-semibold">開始時間 *</label>
                <input
                  type="time"
                  required
                  value={newStartTime}
                  onChange={(e) => setNewStartTime(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-100 focus:outline-none focus:border-[#b2f32a]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 block font-semibold">結束時間 *</label>
                <input
                  type="time"
                  required
                  value={newEndTime}
                  onChange={(e) => setNewEndTime(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-100 focus:outline-none focus:border-[#b2f32a]"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs text-slate-400 block font-semibold">卡片視覺配色</label>
                <select
                  value={newColor}
                  onChange={(e) => setNewColor(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none"
                >
                  {COLOR_OPTIONS.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-2.5 pt-4 border-t border-slate-800/80">
              <button
                type="submit"
                className="flex-1 py-12.5 text-sm font-bold bg-[#b2f32a] text-black hover:bg-[#a1dc21] rounded-xl py-2.5"
              >
                儲存並安排排課 🚀
              </button>
              <button
                type="button"
                onClick={() => setShowAddCourseModal(false)}
                className="px-6 py-2.5 text-sm font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl"
              >
                取消
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}

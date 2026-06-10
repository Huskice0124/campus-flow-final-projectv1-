import React, { useState, useEffect } from "react";
import { 
  LayoutDashboard, 
  Calendar, 
  CheckSquare, 
  Coins, 
  Clock, 
  Plus, 
  TrendingUp, 
  Sliders, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles,
  MapPin,
  Play,
  Square,
  DollarSign
} from "lucide-react";
import { TimetableEvent, TaskItem, ShiftItem, UserProfile, WeeklyGoal } from "../types";

interface DashboardViewProps {
  user: UserProfile;
  timetable: TimetableEvent[];
  tasks: TaskItem[];
  shifts: ShiftItem[];
  goals: WeeklyGoal[];
  onToggleTask: (id: string) => void;
  onAddTask: (task: Omit<TaskItem, "id">) => void;
  onAddShift: (shift: ShiftItem) => void;
  activeTabSetter: (tab: string) => void;
  iosSynced: boolean;
  setIosSynced: (synced: boolean) => void;
}

export default function DashboardView({
  user,
  timetable,
  tasks,
  shifts,
  goals,
  onToggleTask,
  onAddTask,
  onAddShift,
  activeTabSetter,
  iosSynced,
  setIosSynced
}: DashboardViewProps) {
  // Mock Calendar event sync from the backend representation
  const [syncing, setSyncing] = useState(false);
  const [iosEvents, setIosEvents] = useState<any[]>([
    {
      id: "ios-evt-1",
      title: "與小組成員討論需求分析報告",
      source: "iOS 行事曆：林昭妤的行事曆邀約",
      start: "12:30",
      end: "13:30"
    }
  ]);

  // Handle shift stopwatch (打工打卡)
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [stopwatchWage, setStopwatchWage] = useState(190); // default hourly wage
  const [timerIntervalId, setTimerIntervalId] = useState<NodeJS.Timeout | null>(null);
  const [showCheckInModal, setShowCheckInModal] = useState(false);

  // Sync with simulated mock iOS Calendar api
  const triggerIosSync = async () => {
    setSyncing(true);
    try {
      const response = await fetch("/api/syncios", { method: "POST" });
      const data = await response.json();
      if (data.success) {
        // Mock a 1s delay for realistic feedback
        setTimeout(() => {
          setIosSynced(true);
          // Add extra event if not present to show real sync reactivity
          if (data.eventsAdded && data.eventsAdded.length > 1) {
            const parsed = data.eventsAdded.map((e: any) => ({
              id: e.id,
              title: e.title,
              source: e.source,
              start: e.start,
              end: e.end
            }));
            setIosEvents(parsed);
          }
          setSyncing(false);
        }, 1000);
      }
    } catch (err) {
      console.error(err);
      setSyncing(false);
    }
  };

  // Stopwatch effect
  useEffect(() => {
    if (timerRunning) {
      const id = setInterval(() => {
        setTimerSeconds(prev => prev + 1);
      }, 1000);
      setTimerIntervalId(id);
    } else {
      if (timerIntervalId) {
        clearInterval(timerIntervalId);
        setTimerIntervalId(null);
      }
    }
    return () => {
      if (timerIntervalId) clearInterval(timerIntervalId);
    };
  }, [timerRunning]);

  // Format Elapsed Stopwatch Time
  const formatTime = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Calculate stopwatch estimated earnings
  const elapsedHours = timerSeconds / 3600;
  const estimatedEarned = (elapsedHours * stopwatchWage).toFixed(1);

  const handleStopTimerAndLog = () => {
    setTimerRunning(false);
    const totalMinutes = Math.max(1, Math.round(timerSeconds / 60)); // ensure min 1 min
    const hoursDecimal = totalMinutes / 60;
    const finalWage = Math.round(hoursDecimal * stopwatchWage);

    // Compute end time based on current simulated time or 4 hours from now
    const now = new Date();
    const startHourStr = now.toTimeString().slice(0, 5);
    now.setMinutes(now.getMinutes() + totalMinutes);
    const endHourStr = now.toTimeString().slice(0, 5);

    // Prompt user to save shift
    const todayStr = "2026-05-22"; // Anchor date
    
    const loggedShift: ShiftItem = {
      id: "shift-" + Date.now(),
      jobName: "校內圖書館工讀",
      date: todayStr,
      startTime: startHourStr,
      endTime: endHourStr,
      hourlyWage: stopwatchWage,
      location: "櫃檯 / 自主打卡登記",
      isPaid: false,
      notes: `經打工計時卡登錄，累計秒數：${timerSeconds}s (${totalMinutes} 分鐘)，推估薪資：$${finalWage} TWD。`
    };

    onAddShift(loggedShift);
    alert(`🎉 打卡完成並成功存檔！本次打工累計時間：${formatTime(timerSeconds)}，計得薪水約 $${finalWage} TWD 已列入統計清單。`);
    setTimerSeconds(0);
    setShowCheckInModal(false);
  };

  // Compute Today's Date representation in TW
  // Anchor date: 2026-05-22 (Friday)
  const currentSimulatedDate = "5 月 22 日 (星期五)";

  // Filter Friday items for timetable courses
  const todayCourses = timetable.filter(c => c.dayOfWeek === 5);

  // Filter Today's Tasks
  const todayTasks = tasks.filter(t => t.dueDate === "2026-05-22");

  // Filter Today's Shifts
  const todayShifts = shifts.filter(s => s.date === "2026-05-22");

  // Calculate Salary Metrics for May 2026
  // Hours calculated as sum of durations
  const calculateShiftHours = (s: ShiftItem) => {
    const [sH, sM] = s.startTime.split(":").map(Number);
    const [eH, eM] = s.endTime.split(":").map(Number);
    return (eH * 60 + eM - (sH * 60 + sM)) / 60;
  };

  const currentMonthShifts = shifts.filter(s => s.date.startsWith("2026-05"));
  
  const totalMonthHours = currentMonthShifts.reduce((acc, s) => acc + calculateShiftHours(s), 0);
  const totalMonthSalaryEst = currentMonthShifts.reduce((acc, s) => {
    const hours = calculateShiftHours(s);
    return acc + Math.round(hours * s.hourlyWage);
  }, 0);

  const paidSalaryEst = currentMonthShifts
    .filter(s => s.isPaid)
    .reduce((acc, s) => acc + Math.round(calculateShiftHours(s) * s.hourlyWage), 0);

  // Quick Goals status
  const completedGoals = goals.filter(g => g.completed).length;
  const goalProgress = goals.length > 0 ? Math.round((completedGoals / goals.length) * 100) : 0;

  // Simple dialog for inline manual task creation in dashboard
  const [showTaskInput, setShowTaskInput] = useState(false);
  const [newTasksInput, setNewTaskInput] = useState("");

  const handleSimpleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTasksInput.trim()) return;
    onAddTask({
      title: newTasksInput,
      completed: false,
      dueDate: "2026-05-22", // Default to today
      priority: "medium",
      remarks: "由綜合儀表板快速新增",
      syncToCalendar: true
    });
    setNewTaskInput("");
    setShowTaskInput(false);
  };

  // Render Combined Daily Events Chronologically
  // We combine courses (Friday), iOS Events, and Job shifts (Friday)
  interface CombinedEvent {
    timeStart: string;
    timeEnd: string;
    title: string;
    location: string;
    type: "course" | "ios" | "shift";
    tag: string;
    colorLeft: string;
    meta?: string;
  }

  const sortedDailyEvents: CombinedEvent[] = [];

  // Add coursework
  todayCourses.forEach(c => {
    sortedDailyEvents.push({
      timeStart: c.startTime,
      timeEnd: c.endTime,
      title: c.name,
      location: c.classroom,
      type: "course",
      tag: c.isCompulsory ? "必修課程" : "選修課程",
      colorLeft: "border-l-4 border-blue-500",
      meta: c.teacher ? `授課老師：${c.teacher}` : undefined
    });
  });

  // Add iOS calendar if synced
  if (iosSynced) {
    iosEvents.forEach(e => {
      sortedDailyEvents.push({
        timeStart: e.start,
        timeEnd: e.end,
        title: e.title,
        location: e.source,
        type: "ios",
        tag: "iOS 行事曆",
        colorLeft: "border-l-4 border-orange-500",
        meta: "已排程連動"
      });
    });
  }

  // Add Today's Shifts
  todayShifts.forEach(s => {
    sortedDailyEvents.push({
      timeStart: s.startTime,
      timeEnd: s.endTime,
      title: s.jobName + " (排班時段)",
      location: s.location || "未指定地點",
      type: "shift",
      tag: "打工時程",
      colorLeft: "border-l-4 border-[#b2f32a]",
      meta: `時薪計費：$${s.hourlyWage} / ${s.notes || ""}`
    });
  });

  // Sort by start transition hour
  sortedDailyEvents.sort((a, b) => {
    const timeToValue = (t: string) => {
      const [h, m] = t.split(":").map(Number);
      return h * 60 + m;
    };
    return timeToValue(a.timeStart) - timeToValue(b.timeStart);
  });

  return (
    <div className="space-y-6" id="dashboard-hub">
      {/* Upper Welcoming Panel */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight font-display">
            歡迎回來，{user.name}
          </h1>
          <p className="text-slate-400 mt-1 font-sans text-sm">
            今天是 {currentSimulatedDate}。今天也是高效流暢的一天。以下是你今日的行程與目標整合：
          </p>
        </div>

        {/* Quick Utilities bar */}
        <div className="flex flex-wrap items-center gap-3">
          {/* iOS Sync Pill */}
          <button 
            id="ios-sync-trigger"
            onClick={triggerIosSync}
            disabled={syncing}
            className={`flex items-center gap-2 px-4 py-2.1 rounded-full text-xs font-medium border transition-all duration-200 ${
              iosSynced 
                ? "bg-[#b2f32a]/10 border-[#b2f32a] text-[#b2f32a]" 
                : "bg-slate-800/60 border-slate-700/80 text-slate-300 hover:bg-slate-700/80 hover:border-slate-600"
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
            {syncing ? "同步中..." : iosSynced ? "iOS 行事曆已同步 (<2s)" : "串接 iOS 行事曆"}
          </button>

          {/* Quick Add Task */}
          <button
            id="quick-add-task-btn"
            onClick={() => setShowTaskInput(prev => !prev)}
            className="flex items-center gap-1.5 px-4 py-2.1 rounded-xl text-xs font-semibold bg-slate-800 text-slate-100 border border-slate-700/80 hover:bg-slate-700 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            新增任務
          </button>

          {/* Shift Clock-in (打工打卡) */}
          <button
            id="shift-punch-button"
            onClick={() => setShowCheckInModal(true)}
            className="flex items-center gap-1.5 px-4 py-2.1 rounded-xl text-xs font-bold bg-[#b2f32a] text-black hover:bg-[#a1dc21] shadow-lg shadow-[#b2f32a]/10 active:scale-95 transition-all"
          >
            <Clock className="w-4 h-4" />
            打工打卡
          </button>
        </div>
      </div>

      {/* Task input box dropdown */}
      {showTaskInput && (
        <form 
          id="quick-task-form"
          onSubmit={handleSimpleAddTask}
          className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col md:flex-row gap-3 items-stretch shadow-xl"
        >
          <input
            type="text"
            required
            placeholder="輸入今日待辦名稱... (例如：預習下午圖書館借還書工作手冊)"
            value={newTasksInput}
            onChange={(e) => setNewTaskInput(e.target.value)}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold"
            >
              確定新增
            </button>
            <button
              type="button"
              onClick={() => setShowTaskInput(false)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-xl text-xs font-medium"
            >
              取消
            </button>
          </div>
        </form>
      )}

      {/* Stopwatch live UI overlay if running */}
      {timerRunning && (
        <div id="stopwatch-running-alert" className="p-4 bg-[#b2f32a]/10 border border-[#b2f32a]/30 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 animate-pulse">
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-[#b2f32a]" />
            <div>
              <p className="text-xs font-bold text-[#b2f32a] uppercase tracking-wider font-mono">LIVE PUNCH TIMER ACTIVE</p>
              <h4 className="text-lg font-bold text-slate-100">圖書館計時值班中 · 累計時間：{formatTime(timerSeconds)}</h4>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right text-xs text-slate-400 mr-2">
              估算薪水: <span className="text-white font-mono font-bold font-display text-sm">${estimatedEarned}</span> TWD
            </div>
            <button
              onClick={handleStopTimerAndLog}
              className="flex items-center gap-1 px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-lg text-xs"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              停止打卡並記錄
            </button>
          </div>
        </div>
      )}

      {/* Main Grid Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Box Left: Timetable and Calendar list */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#b2f32a]" />
                <h3 className="font-bold text-white text-lg font-display">今日行程與課表整合</h3>
              </div>
              <button
                onClick={() => activeTabSetter("calendar")}
                className="text-slate-400 hover:text-white text-xs font-medium flex items-center gap-1"
              >
                查看完整週計畫 →
              </button>
            </div>

            <div className="p-5 space-y-4">
              {sortedDailyEvents.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-slate-500 text-sm">今日無安排任何課堂或打工，放鬆充電一下吧！</p>
                  {!iosSynced && (
                    <button 
                      onClick={triggerIosSync}
                      className="mt-3 px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-[#b2f32a] rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-3 h-3" /> 同步 iOS 行事曆
                    </button>
                  )}
                </div>
              ) : (
                sortedDailyEvents.map((evt, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-4 p-4 rounded-xl bg-slate-950/60 transition-all hover:bg-slate-950 ${evt.colorLeft}`}
                  >
                    {/* Time frame Display */}
                    <div className="text-center min-w-[90px] font-mono text-slate-400 text-xs border-r border-slate-800/80 pr-4 mt-0.5">
                      <div className="font-semibold text-slate-200">{evt.timeStart}</div>
                      <div className="text-[10px] text-slate-500 mt-1">{evt.timeEnd}</div>
                    </div>

                    {/* Content Section */}
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center flex-wrap gap-2">
                        <h4 className="font-bold text-slate-200 text-sm md:text-base tracking-tight">{evt.title}</h4>
                        {/* Event Category label */}
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          evt.type === "course" 
                            ? "bg-blue-900/40 text-blue-300 border border-blue-800/50" 
                            : evt.type === "ios"
                              ? "bg-orange-950 text-orange-400 border border-orange-900"
                              : "bg-[#b2f32a]/10 text-[#b2f32a] border border-[#b2f32a]/20"
                        }`}>
                          {evt.tag}
                        </span>
                      </div>
                      
                      {/* Placement and metadata */}
                      <p className="text-slate-400 text-xs flex items-center gap-1.5">
                        <MapPin className="w-3 h-3 text-slate-500" />
                        <span>{evt.location}</span>
                        {evt.meta && (
                          <span className="text-slate-500 border-l border-slate-800 pl-2 ml-1">{evt.meta}</span>
                        )}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Box Bottom Left: To-do summary and checkbox checks */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-[#b2f32a]" />
                <h3 className="font-bold text-white text-lg font-display">今日專注待辦事項 (與 Weekly Plan 連動)</h3>
              </div>
              <button
                onClick={() => activeTabSetter("todo")}
                className="text-slate-400 hover:text-white text-xs font-semibold"
              >
                管理清單
              </button>
            </div>

            <div className="p-5 divide-y divide-slate-800/60">
              {todayTasks.length === 0 ? (
                <p className="text-slate-500 py-6 text-center text-sm">此錨定日期 (5/22 今天) 沒有待辦任務。您可以至任務功能板塊建立新計劃！</p>
              ) : (
                todayTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      className={`w-5 h-5 rounded border flex items-center justify-center transition-all mt-0.5 cursor-pointer ${
                        task.completed
                          ? "bg-[#b2f32a] border-[#b2f32a] text-black"
                          : "border-slate-700 hover:border-[#b2f32a] hover:bg-slate-800"
                      }`}
                    >
                      {task.completed && <CheckCircle2 className="w-4 h-4 text-black font-extrabold" />}
                    </button>

                    <div className="flex-1">
                      <p className={`text-sm font-medium ${
                        task.completed ? "line-through text-slate-500" : "text-slate-200"
                      }`}>
                        {task.title}
                      </p>
                      {task.remarks && (
                        <p className="text-xs text-slate-500 mt-1">{task.remarks}</p>
                      )}
                    </div>

                    {/* Deadline metadata label */}
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      task.completed 
                        ? "bg-slate-900 text-slate-500" 
                        : task.priority === "high" 
                          ? "bg-red-500/10 text-red-400 border border-red-500/20" 
                          : "bg-slate-800 text-slate-400"
                    }`}>
                      {task.completed ? "已完成" : "今天截止"}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Box Right Column: Salary, Stats, Progress Widget */}
        <div className="space-y-6">
          
          {/* Salary Widget Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm relative overflow-hidden">
            <div className="absolute right-0 top-0 -mr-6 -mt-6 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl" />
            
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">Part-Time tracker</span>
                <h3 className="font-bold text-white text-base mt-1 flex items-center gap-1.5 font-display">
                  <Coins className="w-4 h-4 text-[#b2f32a]" />
                  本月薪資累計統計
                </h3>
              </div>
              <button
                type="button"
                onClick={() => activeTabSetter("salary")}
                className="text-xs font-semibold text-slate-400 hover:text-white"
              >
                記帳明細
              </button>
            </div>

            <div className="mt-6 space-y-1">
              <span className="text-slate-400 text-xs">預估本月總收入 (TWD)</span>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-extrabold text-[#b2f32a] font-display font-mono">
                  ${totalMonthSalaryEst.toLocaleString()}
                </span>
                <span className="text-xs text-[#b2f32a] font-semibold flex items-center">
                  <TrendingUp className="w-3.5 h-3.5 mr-0.5" /> 較上月增加 15% 工時
                </span>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-800/80 grid grid-cols-2 gap-4">
              <div>
                <span className="text-[10px] text-slate-500 uppercase tracking-wider block">本月總工時</span>
                <span className="text-lg font-bold text-slate-200 mt-1 block font-mono">
                  {totalMonthHours} 小時
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase tracking-wider block">已入帳落袋薪資</span>
                <span className="text-lg font-bold text-emerald-400 mt-1 block font-mono">
                  ${paidSalaryEst.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Weekly goal widget card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-bold text-white text-sm flex items-center gap-1.5 font-display">
                <Sliders className="w-4 h-4 text-emerald-400" />
                每週目標與整合狀態
              </h4>
              <span className="text-xs font-bold text-slate-400">{completedGoals}/{goals.length}</span>
            </div>

            <div className="space-y-3">
              <div className="text-xs text-slate-300">
                每週目標：預期順利完成學期報告與打工，學業事業並進。
              </div>

              {/* Progress bar */}
              <div className="space-y-1 pt-1">
                <div className="flex items-center justify-between text-[11px] font-semibold font-mono">
                  <span className="text-slate-500">當前進度</span>
                  <span className="text-[#b2f32a]">{goalProgress}%</span>
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-[#b2f32a] h-full transition-all duration-500" 
                    style={{ width: `${goalProgress}%` }}
                  />
                </div>
              </div>

              <div className="bg-slate-950 border border-slate-850 p-3.5 rounded-xl text-[11px] text-slate-400 space-y-1.5 leading-relaxed mt-2.5">
                <span className="font-bold text-slate-200 block">💡 整合性設計提示：</span>
                學生架構已啟用跨模組資料同步，在 To-Do 設定有截止日的任務時，若選擇連動，會自動在「行事曆課表」對應的日期格子中即時顯現。
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Clock-In Trigger Modal Component mock */}
      {showCheckInModal && (
        <div id="checkin-modal" className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-slate-900 border border-slate-800 max-w-md w-full rounded-2xl p-6 shadow-2xl relative space-y-5">
            <button 
              type="button"
              onClick={() => setShowCheckInModal(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-white"
            >
              ✕
            </button>
            
            <div className="text-center space-y-1">
              <Clock className="w-10 h-10 text-[#b2f32a] mx-auto" />
              <h3 className="text-lg font-bold text-white font-display">圖書館值班打工計時器</h3>
              <p className="text-xs text-slate-400">一鍵上下班，自動結算與工讀排程連動</p>
            </div>

            <div className="p-5 bg-slate-950 border border-slate-850 rounded-xl space-y-4 text-center">
              <div>
                <span className="text-[10px] text-slate-500 block uppercase tracking-wider font-mono">ELAPSED TIMER</span>
                <span className="text-3xl font-extrabold text-white font-mono block mt-1 tracking-widest leading-none">
                  {formatTime(timerSeconds)}
                </span>
              </div>
              <div className="text-xs text-slate-400 border-t border-slate-850 pt-3 flex justify-between">
                <span>目前時薪參數:</span>
                <span className="font-bold text-[#b2f32a] font-mono">$190 / 小時</span>
              </div>
              <div className="text-xs text-slate-400 flex justify-between">
                <span>本次累計應計報酬:</span>
                <span className="font-bold text-emerald-400 font-mono">${estimatedEarned} TWD</span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              {!timerRunning ? (
                <button
                  type="button"
                  onClick={() => setTimerRunning(true)}
                  className="w-full py-2.5 bg-[#b2f32a] hover:bg-[#a1dc21] text-black font-extrabold rounded-xl text-sm"
                >
                  開始打卡上班 🚀
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStopTimerAndLog}
                  className="w-full py-2.5 bg-red-600 hover:bg-red-500 text-white font-extrabold rounded-xl text-sm"
                >
                  下班打卡並登記 ⏱️
                </button>
              )}

              {!timerRunning && timerSeconds > 0 && (
                <button
                  type="button"
                  onClick={() => setTimerSeconds(0)}
                  className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-400 font-semibold rounded-xl text-xs"
                >
                  重設打卡累計
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setShowCheckInModal(false);
                  activeTabSetter("salary");
                }}
                className="w-full text-center text-xs text-slate-400 hover:text-white pt-1.5 underline underline-offset-4"
              >
                或直接開啟打工記帳簿手動登記
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

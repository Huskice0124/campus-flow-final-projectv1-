import React, { useState } from "react";
import { 
  Coins, 
  Clock, 
  Plus, 
  Trash2, 
  TrendingUp, 
  AlertCircle, 
  MapPin, 
  DollarSign, 
  HelpCircle,
  FileText,
  BadgeAlert,
  ArrowDownCircle,
  ArrowUpCircle,
  PiggyBank
} from "lucide-react";
import { ShiftItem, UserProfile } from "../types";

// Seed structural standard expenses
interface StudentExpense {
  id: string;
  item: string;
  amount: number;
  date: string;
  category: "study" | "food" | "traffic" | "social";
}

interface SalaryViewProps {
  user: UserProfile;
  shifts: ShiftItem[];
  onAddShift: (shift: ShiftItem) => void;
  onDeleteShift: (id: string) => void;
  onTogglePaidStatus: (id: string) => void;
  onUpdateTargetIncome: (amount: number) => void;
}

export default function SalaryView({
  user,
  shifts,
  onAddShift,
  onDeleteShift,
  onTogglePaidStatus,
  onUpdateTargetIncome
}: SalaryViewProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [jobName, setJobName] = useState("校內圖書館工讀");
  const [date, setDate] = useState("2026-05-22");
  const [startTime, setStartTime] = useState("14:00");
  const [endTime, setEndTime] = useState("18:00");
  const [hourlyWage, setHourlyWage] = useState(190);
  const [location, setLocation] = useState("2F 借還書櫃檯");
  const [notes, setNotes] = useState("");
  const [isPaid, setIsPaid] = useState(false);

  // Dynamic user-custom monthly income setter
  const [editingTarget, setEditingTarget] = useState(false);
  const [tempTarget, setTempTarget] = useState(user.monthlyTargetIncome);

  // Student Expenses tracking
  const [expenses, setExpenses] = useState<StudentExpense[]>([
    { id: "exp-1", item: "文學批評與理論原文書", amount: 1200, date: "2026-05-19", category: "study" },
    { id: "exp-2", item: "悠遊卡加值 (通學火車通勤)", amount: 500, date: "2026-05-15", category: "traffic" },
    { id: "exp-3", item: "與第九組組員專案討論下午茶", amount: 280, date: "2026-05-20", category: "social" },
    { id: "exp-4", item: "校內學生餐廳午餐累計", amount: 650, date: "2026-05-21", category: "food" }
  ]);

  const [expItem, setExpItem] = useState("");
  const [expAmount, setExpAmount] = useState<number>(150);
  const [expCate, setExpCate] = useState<"study" | "food" | "traffic" | "social">("study");

  const handleLogExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expItem.trim() || expAmount <= 0) return;
    const newExp: StudentExpense = {
      id: "exp-" + Date.now(),
      item: expItem,
      amount: expAmount,
      date: "2026-05-22",
      category: expCate
    };
    setExpenses([newExp, ...expenses]);
    setExpItem("");
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses(expenses.filter(e => e.id !== id));
  };

  const handleCreateShift = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobName.trim()) return;

    onAddShift({
      id: "shift-" + Date.now(),
      jobName,
      date,
      startTime,
      endTime,
      hourlyWage,
      location: location || undefined,
      notes: notes || undefined,
      isPaid
    });

    // Reset Form
    setShowAddForm(false);
    setDate("2026-05-22");
    setNotes("");
  };

  // Calculations
  const calculateHours = (s: ShiftItem) => {
    const [sH, sM] = s.startTime.split(":").map(Number);
    const [eH, eM] = s.endTime.split(":").map(Number);
    return Math.max(0, (eH * 60 + eM - (sH * 60 + sM)) / 60);
  };

  // May 2026 Shifts stats
  const mayShifts = shifts.filter(s => s.date.startsWith("2026-05"));
  const mayHoursTotal = mayShifts.reduce((acc, s) => acc + calculateHours(s), 0);
  
  // Total computed wages in May
  const totalMayEarnings = mayShifts.reduce((acc, s) => {
    const hrs = calculateHours(s);
    return acc + Math.round(hrs * s.hourlyWage);
  }, 0);

  // Already pocketed
  const completedPocketedWages = mayShifts
    .filter(s => s.isPaid)
    .reduce((acc, s) => acc + Math.round(calculateHours(s) * s.hourlyWage), 0);

  // Pending payout
  const pendingCollection = totalMayEarnings - completedPocketedWages;

  // Expenses totals
  const totalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);

  // Disposable net budget
  const netEarnings = totalMayEarnings - totalExpenses;

  // Progress toward target
  const progressPercent = Math.min(100, Math.round((totalMayEarnings / user.monthlyTargetIncome) * 100));

  const saveTarget = () => {
    onUpdateTargetIncome(tempTarget);
    setEditingTarget(false);
  };

  return (
    <div className="space-y-6" id="salary-workspace">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5 font-display">
            <Coins className="text-[#b2f32a] w-6 h-6" />
            打工與薪資開支管家
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            記錄工時排班、追蹤實得報酬，並結合大學生日常與學習花費，讓收支一目了然。
          </p>
        </div>

        <button
          onClick={() => setShowAddForm(prev => !prev)}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#b2f32a] hover:bg-[#a1dc21] text-black font-extrabold rounded-xl text-xs transition-colors self-start sm:self-center"
        >
          <Plus className="w-4 h-4 text-black font-extrabold" />
          登記工時班次
        </button>
      </div>

      {/* Main Budget Stats dashboard row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Stat 1: Total May earnings estimate */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-2 relative overflow-hidden">
          <div className="flex justify-between items-start text-slate-400 text-xs font-semibold">
            <span>本月排班預計總收入</span>
            <ArrowUpCircle className="w-4 h-4 text-[#b2f32a]" />
          </div>
          <div>
            <span className="text-2xl font-black text-white font-mono font-display">${totalMayEarnings.toLocaleString()}</span>
            <span className="text-xs text-slate-500 font-mono block mt-1">5月累計 {mayHoursTotal} 工時</span>
          </div>
        </div>

        {/* Stat 2: pocketed wages */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-2 relative overflow-hidden">
          <div className="flex justify-between items-start text-slate-400 text-xs font-semibold">
            <span>已落袋薪資 (已發薪)</span>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          </div>
          <div>
            <span className="text-2xl font-black text-emerald-400 font-mono font-display">${completedPocketedWages.toLocaleString()}</span>
            <span className="text-xs text-slate-500 font-mono block mt-1">已實收進帳</span>
          </div>
        </div>

        {/* Stat 3: pending payout */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-2 relative overflow-hidden">
          <div className="flex justify-between items-start text-slate-400 text-xs font-semibold">
            <span>待發放未入帳</span>
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
          </div>
          <div>
            <span className="text-2xl font-black text-amber-500 font-mono font-display">${pendingCollection.toLocaleString()}</span>
            <span className="text-xs text-slate-500 font-mono block mt-1">與記帳薪資連動</span>
          </div>
        </div>

        {/* Stat 4: life expenses */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-2 relative overflow-hidden">
          <div className="flex justify-between items-start text-slate-400 text-xs font-semibold">
            <span>本月日常開銷與學習花費</span>
            <ArrowDownCircle className="w-4 h-4 text-red-400" />
          </div>
          <div>
            <span className="text-2xl font-black text-red-400 font-mono font-display">-${totalExpenses.toLocaleString()}</span>
            <span className="text-xs text-slate-500 font-mono block mt-1">實質淨存：${netEarnings.toLocaleString()}</span>
          </div>
        </div>

      </div>

      {/* Target goals editor */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div className="space-y-0.5">
            <h4 className="font-bold text-white text-sm flex items-center gap-1.5 font-display">
              <PiggyBank className="w-4 h-4 text-pink-400" />
              打工圓夢計畫：本季每月目標薪水
            </h4>
            <p className="text-xs text-slate-400">自訂存款或兼職收入目標，掌握工讀進度。</p>
          </div>

          <div className="flex items-center gap-2">
            {editingTarget ? (
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  value={tempTarget}
                  onChange={(e) => setTempTarget(Number(e.target.value))}
                  className="bg-slate-950 border border-slate-800 text-xs py-1 px-2.5 w-24 rounded-lg text-white font-mono focus:outline-none focus:ring-1 focus:ring-[#b2f32a]"
                />
                <button
                  type="button"
                  onClick={saveTarget}
                  className="px-2.5 py-1 bg-[#b2f32a] text-black text-[11px] font-bold rounded-lg hover:bg-opacity-90 cursor-pointer"
                >
                  儲存
                </button>
                <button
                  type="button"
                  onClick={() => setEditingTarget(false)}
                  className="px-2.5 py-1 bg-slate-800 text-slate-400 text-[11px] font-medium rounded-lg"
                >
                  取消
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <span className="text-xs text-slate-300">
                  當前目標：<span className="font-bold font-mono text-white">${user.monthlyTargetIncome.toLocaleString()} 元</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setTempTarget(user.monthlyTargetIncome);
                    setEditingTarget(true);
                  }}
                  className="text-[11px] text-[#b2f32a] hover:underline font-semibold bg-slate-950 border border-slate-800/80 px-2.5 py-1 rounded-lg"
                >
                  調整目標
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Target Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono font-bold">
            <span className="text-slate-500">5月達標進度</span>
            <span className="text-[#b2f32a]">{progressPercent}%</span>
          </div>
          <div className="w-full bg-slate-950 h-3.5 rounded-full overflow-hidden p-0.5 border border-slate-800">
            <div 
              className="bg-gradient-to-r from-emerald-500 to-[#b2f32a] h-full rounded-full transition-all duration-500" 
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="text-[10px] text-slate-500 leading-none">
            {progressPercent >= 100 ? "🎉 恭喜已超越本月打工兼職目標！" : `距離目標尚缺 $${Math.max(0, user.monthlyTargetIncome - totalMayEarnings).toLocaleString()} 元，繼續保持。`}
          </p>
        </div>
      </div>

      {/* Add Shift form drop down */}
      {showAddForm && (
        <form onSubmit={handleCreateShift} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-800/60">
            <h3 className="text-base font-bold text-white font-display">登錄新的打工排班/完工班次</h3>
            <button type="button" onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-white">✕</button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs text-slate-400 block font-semibold">打工單位名稱 *</label>
              <input
                type="text"
                required
                value={jobName}
                onChange={(e) => setJobName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-400 block font-semibold">排班日期 *</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-100 focus:outline-none font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-400 block font-semibold">每小時時薪 (TWD) *</label>
              <input
                type="number"
                required
                value={hourlyWage}
                onChange={(e) => setHourlyWage(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-100 focus:outline-none font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-400 block font-semibold">開始時間 *</label>
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-100 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-400 block font-semibold">結束時間 *</label>
              <input
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-100 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-400 block font-semibold">打工地點簡稱</label>
              <input
                type="text"
                placeholder="校內圖書館 2F 櫃檯"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-100 focus:outline-none"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs text-slate-400 block font-semibold">班次簡述/備忘註記</label>
              <input
                type="text"
                placeholder="常規貼編目黏標籤值班報告。"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-100 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-400 block font-semibold">發薪付款狀態</label>
              <div className="pt-2">
                <label className="flex items-center gap-1.5 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPaid}
                    onChange={(e) => setIsPaid(e.target.checked)}
                    className="accent-[#b2f32a] w-4 h-4"
                  />
                  此班次已支付入袋
                </label>
              </div>
            </div>
          </div>

          <div className="flex gap-2.5 pt-2 border-t border-slate-800/60">
            <button
              type="submit"
              className="flex-1 py-2 bg-[#b2f32a] text-black text-xs font-extrabold rounded-xl hover:bg-opacity-95 transition-all"
            >
              登記並連動至大課表 🚀
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-xl"
            >
              取消
            </button>
          </div>
        </form>
      )}

      {/* Main split: Shift Table Lists VS Balance Log Sheets */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Shifts Table List: Left 3 columns */}
        <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-800/60">
            <h3 className="font-bold text-white text-base font-display">本月值班/記帳明細</h3>
            <span className="text-[10px] text-slate-500 font-mono">共 {mayShifts.length} 次工作紀錄</span>
          </div>

          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {shifts.map((s) => {
              const hrs = calculateHours(s);
              const wage = Math.round(hrs * s.hourlyWage);

              return (
                <div
                  key={s.id}
                  className="p-3.5 bg-slate-950 border border-slate-850 rounded-xl relative group flex justify-between gap-3 hover:border-slate-700 transition"
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center flex-wrap gap-2">
                      <h4 className="font-bold text-slate-200 text-sm">{s.jobName}</h4>
                      <button
                        type="button"
                        onClick={() => onTogglePaidStatus(s.id)}
                        className={`px-1.5 py-0.2 rounded text-[9px] font-bold transition-colors ${
                          s.isPaid
                            ? "bg-emerald-950 text-emerald-400 border border-emerald-900"
                            : "bg-amber-950 text-amber-400 border border-amber-900"
                        }`}
                        title="點擊切換結帳狀態"
                      >
                        {s.isPaid ? "● 已發薪" : "○ 未發薪"}
                      </button>
                    </div>

                    <div className="text-xs text-slate-400 space-y-0.5 font-mono">
                      <p className="font-sans">日期：{s.date} ({s.startTime} - {s.endTime})</p>
                      <p className="text-[11px] text-slate-500">地點：{s.location || "自主值勤"} · 共計 {hrs} 小時</p>
                    </div>

                    {s.notes && (
                      <p className="text-[11px] bg-slate-900 p-2 rounded text-slate-500 leading-normal line-clamp-1 group-hover:line-clamp-none">
                        備忘: {s.notes}
                      </p>
                    )}
                  </div>

                  <div className="text-right flex flex-col justify-between items-end shrink-0 pl-1">
                    <div>
                      <span className="text-xs text-slate-500 block font-mono">${s.hourlyWage}/hr</span>
                      <span className="text-sm font-extrabold text-[#b2f32a] font-mono">+${wage.toLocaleString()} 元</span>
                    </div>

                    <button
                      onClick={() => {
                        if (confirm(`確定要刪除這筆打工排班嗎？`)) {
                          onDeleteShift(s.id);
                        }
                      }}
                      className="text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 p-1 rounded transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}

            {shifts.length === 0 && (
              <p className="text-slate-500 text-center py-12 text-xs">尚無任何班次記錄。可以使用上方的「打工打卡」或右側「登記班次」填寫。</p>
            )}
          </div>
        </div>

        {/* Expense Sheet: Right 2 columns */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="pb-2 border-b border-slate-800/60">
            <h3 className="font-bold text-white text-base font-display flex items-center gap-1">
              <ArrowDownCircle className="w-4 h-4 text-red-400" />
              生活與學習開銷管理
            </h3>
            <p className="text-xs text-slate-400 mt-1">計算打工實得如何分配，維繫資產平衡。</p>
          </div>

          {/* Log Expense Form */}
          <form onSubmit={handleLogExpense} className="p-3.5 bg-slate-950 border border-slate-850 rounded-xl space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="col-span-2 space-y-0.5">
                <label className="text-[10px] text-slate-400 font-bold block">消費項目名稱</label>
                <input
                  type="text"
                  required
                  placeholder="如：二手原文書、咖啡、午餐"
                  value={expItem}
                  onChange={(e) => setExpItem(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none"
                />
              </div>

              <div className="space-y-0.5">
                <label className="text-[10px] text-slate-400 font-bold block">金額</label>
                <input
                  type="number"
                  required
                  value={expAmount}
                  onChange={(e) => setExpAmount(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none font-mono"
                />
              </div>

              <div className="space-y-0.5">
                <label className="text-[10px] text-slate-400 font-bold block">消費範疇</label>
                <select
                  value={expCate}
                  onChange={(e) => setExpCate(e.target.value as any)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-xs text-slate-100 focus:outline-none"
                >
                  <option value="study">📚 讀書學習</option>
                  <option value="food">🍱 餐飲伙食</option>
                  <option value="traffic">🚌 通勤乘車</option>
                  <option value="social">💬 社交休閒</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-1.5 bg-red-650 hover:bg-red-600 text-white font-bold rounded-lg text-xs"
            >
              登載消費支出 💸
            </button>
          </form>

          {/* Expenses List */}
          <div className="space-y-2 max-h-[250px] overflow-y-auto">
            {expenses.map((exp) => (
              <div 
                key={exp.id} 
                className="p-2.5 bg-slate-950 border border-slate-850 rounded-xl flex items-center justify-between gap-2.5 group"
              >
                <div>
                  <span className="text-xs font-semibold text-slate-200 block">{exp.item}</span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {exp.category === "study" ? "📚 閱讀學雜" : exp.category === "food" ? "🍱 餐飲伙食" : exp.category === "traffic" ? "🚌 通學乘車" : "💬 聯社交友"} · {exp.date}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-semibold text-red-400 font-mono">
                  <span>-${exp.amount}</span>
                  <button
                    onClick={() => handleDeleteExpense(exp.id)}
                    className="text-slate-550 hover:text-red-400 opacity-0 group-hover:opacity-100"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>

    </div>
  );
}

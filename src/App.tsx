import React, { useState, useEffect } from "react";
import { 
  LayoutDashboard, 
  Calendar, 
  CheckSquare, 
  Coins, 
  Sparkles, 
  GraduationCap, 
  User, 
  HelpCircle,
  Menu,
  X
} from "lucide-react";

// Types
import { TimetableEvent, TaskItem, ShiftItem, StudyNote, WeeklyGoal, UserProfile } from "./types";

// Seed defaults
import { 
  DEFAULT_USER, 
  DEFAULT_TIMETABLE, 
  DEFAULT_TASKS, 
  DEFAULT_SHIFTS, 
  DEFAULT_NOTES, 
  DEFAULT_GOALS 
} from "./seedData";

// Components
import DashboardView from "./components/DashboardView";
import TimetableView from "./components/TimetableView";
import TodoView from "./components/TodoView";
import SalaryView from "./components/SalaryView";
import NotesView from "./components/NotesView";

export default function App() {
  // Mobile navigation drawer toggle
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // States
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [user, setUser] = useState<UserProfile>(() => {
    const local = localStorage.getItem("cf_user");
    return local ? JSON.parse(local) : DEFAULT_USER;
  });

  const [timetable, setTimetable] = useState<TimetableEvent[]>(() => {
    const local = localStorage.getItem("cf_timetable");
    return local ? JSON.parse(local) : DEFAULT_TIMETABLE;
  });

  const [tasks, setTasks] = useState<TaskItem[]>(() => {
    const local = localStorage.getItem("cf_tasks");
    return local ? JSON.parse(local) : DEFAULT_TASKS;
  });

  const [shifts, setShifts] = useState<ShiftItem[]>(() => {
    const local = localStorage.getItem("cf_shifts");
    return local ? JSON.parse(local) : DEFAULT_SHIFTS;
  });

  const [notes, setNotes] = useState<StudyNote[]>(() => {
    const local = localStorage.getItem("cf_notes");
    return local ? JSON.parse(local) : DEFAULT_NOTES;
  });

  const [goals, setGoals] = useState<WeeklyGoal[]>(() => {
    const local = localStorage.getItem("cf_goals");
    return local ? JSON.parse(local) : DEFAULT_GOALS;
  });

  const [iosSynced, setIosSynced] = useState<boolean>(() => {
    const local = localStorage.getItem("cf_ios_synced");
    return local ? JSON.parse(local) : false;
  });

  // Persist states automatically to localstorage
  useEffect(() => {
    localStorage.setItem("cf_user", JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem("cf_timetable", JSON.stringify(timetable));
  }, [timetable]);

  useEffect(() => {
    localStorage.setItem("cf_tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("cf_shifts", JSON.stringify(shifts));
  }, [shifts]);

  useEffect(() => {
    localStorage.setItem("cf_notes", JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem("cf_goals", JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem("cf_ios_synced", JSON.stringify(iosSynced));
  }, [iosSynced]);

  // Global Handlers
  const handleToggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const handleAddTask = (newTask: Omit<TaskItem, "id">) => {
    const task: TaskItem = {
      ...newTask,
      id: "task-" + Date.now()
    };
    setTasks(prev => [task, ...prev]);
  };

  const handleDeleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const handleAddShift = (newShift: ShiftItem) => {
    setShifts(prev => [newShift, ...prev]);
  };

  const handleDeleteShift = (id: string) => {
    setShifts(prev => prev.filter(s => s.id !== id));
  };

  const handleTogglePaidStatus = (id: string) => {
    setShifts(prev => prev.map(s => s.id === id ? { ...s, isPaid: !s.isPaid } : s));
  };

  const handleUpdateTargetIncome = (amount: number) => {
    setUser(prev => ({ ...prev, monthlyTargetIncome: amount }));
  };

  const handleAddCourse = (newCourse: TimetableEvent) => {
    setTimetable(prev => [...prev, newCourse]);
  };

  const handleDeleteCourse = (id: string) => {
    setTimetable(prev => prev.filter(c => c.id !== id));
  };

  const handleToggleGoal = (id: string) => {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, completed: !g.completed } : g));
  };

  const handleAddGoal = (text: string) => {
    const goal: WeeklyGoal = {
      id: "g-" + Date.now(),
      text,
      completed: false
    };
    setGoals(prev => [...prev, goal]);
  };

  const handleDeleteGoal = (id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
  };

  const handleAddNote = (newNote: StudyNote) => {
    setNotes(prev => [newNote, ...prev]);
  };

  const handleUpdateNote = (id: string, updated: Partial<StudyNote>) => {
    setNotes(prev => prev.map(n => n.id === id ? { ...n, ...updated } : n));
  };

  const handleDeleteNote = (id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
  };

  const navigationItems = [
    { id: "dashboard", label: "綜合總覽", icon: LayoutDashboard },
    { id: "calendar", label: "課表與行事曆", icon: Calendar },
    { id: "todo", label: "每週計畫 & To-Do", icon: CheckSquare },
    { id: "salary", label: "打工薪資追蹤", icon: Coins },
    { id: "notes", label: "AI 課堂筆記", icon: Sparkles },
  ];

  return (
    <div className="min-h-screen bg-[#090a0f] text-slate-100 flex flex-col md:flex-row antialiased font-sans">
      
      {/* Mobile Top Header bar */}
      <header className="md:hidden bg-[#0f111a] border-b border-slate-800/80 px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <GraduationCap className="text-[#b2f32a] w-6 h-6" />
          <span className="font-display font-bold text-lg text-white">Campus Flow</span>
        </div>

        <button
          onClick={() => setMobileMenuOpen(prev => !prev)}
          className="text-slate-300 hover:text-white focus:outline-none p-1 bg-slate-900 rounded-lg border border-slate-800/80"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* SIDEBAR NAVIGATION: Desktop Column & Mobile slide-out drawer */}
      <aside className={`
        fixed inset-y-0 left-0 transform ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full"}
        md:translate-x-0 md:static md:flex-none
        w-64 bg-[#0f111a] border-r border-slate-900 flex flex-col justify-between
        transition-transform duration-300 ease-in-out z-50
      `}>
        <div className="p-6 space-y-8">
          
          {/* Logo Section */}
          <div className="hidden md:flex items-center gap-2.5">
            <GraduationCap className="text-[#b2f32a] w-7 h-7" />
            <span className="font-display font-bold text-xl text-white tracking-tight">
              Campus <span className="text-[#b2f32a]">Flow</span>
            </span>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500 block mb-3 px-3">
              主要功能
            </span>

            {/* Menu Buttons mapping */}
            <nav className="space-y-1.5">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false); // Close mobile drawer on selection
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs md:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                      isActive 
                        ? "bg-[#b2f32a]/10 text-[#b2f32a] border-l-3 border-[#b2f32a]" 
                        : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Sidebar Profile Card footer */}
        <div className="p-6 border-t border-slate-900 bg-slate-950/40">
          <div className="flex items-center gap-3">
            {/* Elegant avatar placeholder utilizing background CSS gradient */}
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-500 via-[#b2f32a] to-blue-400 p-0.5 shadow-sm">
              <div className="w-full h-full bg-[#0f111a] rounded-full flex items-center justify-center">
                <span className="text-white font-extrabold text-xs">美辰</span>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-slate-100 text-xs md:text-sm">{user.name}</h4>
              <p className="text-[10px] text-slate-400 mt-0.5">{user.department}</p>
            </div>
          </div>
        </div>

      </aside>

      {/* Screen Backdrop for Mobile drawer when open */}
      {mobileMenuOpen && (
        <div 
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/80 z-40 md:hidden backdrop-blur-xs" 
        />
      )}

      {/* MAIN VIEW CANVAS PORT */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full transition-all duration-300">
        
        {/* Render respective sub view dynamically */}
        {activeTab === "dashboard" && (
          <DashboardView
            user={user}
            timetable={timetable}
            tasks={tasks}
            shifts={shifts}
            goals={goals}
            onToggleTask={handleToggleTask}
            onAddTask={handleAddTask}
            onAddShift={handleAddShift}
            activeTabSetter={setActiveTab}
            iosSynced={iosSynced}
            setIosSynced={setIosSynced}
          />
        )}

        {activeTab === "calendar" && (
          <TimetableView
            timetable={timetable}
            tasks={tasks}
            shifts={shifts}
            goals={goals}
            onAddCourse={handleAddCourse}
            onDeleteCourse={handleDeleteCourse}
            onToggleGoal={handleToggleGoal}
            onAddGoal={handleAddGoal}
            onDeleteGoal={handleDeleteGoal}
            iosSynced={iosSynced}
          />
        )}

        {activeTab === "todo" && (
          <TodoView
            tasks={tasks}
            onToggleTask={handleToggleTask}
            onAddTask={handleAddTask}
            onDeleteTask={handleDeleteTask}
          />
        )}

        {activeTab === "salary" && (
          <SalaryView
            user={user}
            shifts={shifts}
            onAddShift={handleAddShift}
            onDeleteShift={handleDeleteShift}
            onTogglePaidStatus={handleTogglePaidStatus}
            onUpdateTargetIncome={handleUpdateTargetIncome}
          />
        )}

        {activeTab === "notes" && (
          <NotesView
            notes={notes}
            timetable={timetable}
            onAddNote={handleAddNote}
            onUpdateNote={handleUpdateNote}
            onDeleteNote={handleDeleteNote}
          />
        )}

      </main>

    </div>
  );
}

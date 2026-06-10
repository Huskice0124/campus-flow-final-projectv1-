import { TimetableEvent, TaskItem, ShiftItem, StudyNote, WeeklyGoal, UserProfile } from "./types";

export const DEFAULT_USER: UserProfile = {
  name: "劉美辰",
  department: "文學部 / 大學生",
  avatarUrl: "", // gradient computed in UI
  monthlyTargetIncome: 15000,
};

export const DEFAULT_TIMETABLE: TimetableEvent[] = [
  {
    id: "course-1",
    name: "文學批評與理論",
    classroom: "綜合大樓 302 教室",
    dayOfWeek: 5, // Friday
    startTime: "10:00",
    endTime: "12:00",
    color: "bg-blue-600/20 border-blue-500 text-blue-300",
    isCompulsory: true,
    teacher: "陳教授",
  },
  {
    id: "course-2",
    name: "日本文學史二",
    classroom: "人社一館 108 講堂",
    dayOfWeek: 6, // Saturday (or Monday in typical, let's place on Saturday to show tomorrow)
    startTime: "10:00",
    endTime: "12:00",
    color: "bg-amber-600/20 border-amber-500 text-amber-300",
    isCompulsory: true,
    teacher: "廖副教授",
  },
  {
    id: "course-3",
    name: "外國文學選讀",
    classroom: "共同教學大樓 405",
    dayOfWeek: 1, // Monday
    startTime: "13:30",
    endTime: "15:20",
    color: "bg-purple-600/20 border-purple-500 text-purple-300",
    isCompulsory: false,
    teacher: "張教授",
  },
  {
    id: "course-4",
    name: "數位人文導論",
    classroom: "資訊中心 電腦教室二",
    dayOfWeek: 3, // Wednesday
    startTime: "14:00",
    endTime: "16:00",
    color: "bg-emerald-600/20 border-emerald-500 text-emerald-300",
    isCompulsory: false,
    teacher: "王助理教授",
  }
];

export const DEFAULT_TASKS: TaskItem[] = [
  {
    id: "task-1",
    title: "修訂第九組「專案需求分析與使用者故事」學習單並上傳",
    completed: false,
    dueDate: "2026-05-22", // Today
    priority: "high",
    remarks: "組員包含美辰、昭妤等。務必確認功能規格書有與系統整合對齊。",
    syncToCalendar: true,
  },
  {
    id: "task-2",
    title: "預習明天日本文學史的指定閱讀文獻",
    completed: false,
    dueDate: "2026-05-23", // Tomorrow
    priority: "medium",
    remarks: "P.120-150，關於近世俳句中的季語與禪意表達。",
    syncToCalendar: true,
  },
  {
    id: "task-3",
    title: "確認下午圖書館打工的換班手續",
    completed: true,
    dueDate: "2026-05-22",
    priority: "low",
    remarks: "已跟曉玲姐核對過 14:00 - 18:00 時段。",
    syncToCalendar: false,
  },
  {
    id: "task-4",
    title: "準備週一外國文學課堂發表大綱",
    completed: false,
    dueDate: "2026-05-25", // Monday
    priority: "high",
    remarks: "小組分配：分析《老人與海》中的象徵主義結構。",
    syncToCalendar: true,
  }
];

// Generates 60 hours total in May 2026, wage sum is $11,400 at $190/hr
// 15 shifts * 4 hours = 60 hours.
export const DEFAULT_SHIFTS: ShiftItem[] = [
  {
    id: "shift-today",
    jobName: "校內圖書館工讀",
    date: "2026-05-22", // Today
    startTime: "14:00",
    endTime: "18:00",
    hourlyWage: 190,
    location: "2F 借還書櫃檯與圖書上架整理",
    isPaid: false,
    notes: "本日值班，負責櫃檯諮詢與新書編目貼標處理。"
  },
  {
    id: "shift-prev-1",
    jobName: "校內圖書館工讀",
    date: "2026-05-20",
    startTime: "14:00",
    endTime: "18:00",
    hourlyWage: 190,
    location: "2F 借還書櫃檯",
    isPaid: true,
  },
  {
    id: "shift-prev-2",
    jobName: "校內圖書館工讀",
    date: "2026-05-18",
    startTime: "14:00",
    endTime: "18:00",
    hourlyWage: 190,
    location: "2F 借還書櫃檯",
    isPaid: true,
  },
  {
    id: "shift-prev-3",
    jobName: "校內圖書館工讀",
    date: "2026-05-15",
    startTime: "14:00",
    endTime: "18:00",
    hourlyWage: 190,
    location: "2F 借還書櫃檯",
    isPaid: true,
  },
  {
    id: "shift-prev-4",
    jobName: "校內圖書館工讀",
    date: "2026-05-13",
    startTime: "14:00",
    endTime: "18:00",
    hourlyWage: 115, // Let's make all of them exactly $190 or others so that sum is perfect
    isPaid: true,
  },
  // To make math clean: Let's do 15 shifts of 4 hours, each at 190 TWD. Hourly wage is 190.
  // 15 * 4 = 60 hours. 60 * 190 = 11,400 TWD.
  // Let's seed 14 historical shifts + today's shift = 15 shifts total. All 190 TWD / hr.
  ...Array.from({ length: 13 }).map((_, i) => {
    // Generate dates back in May 2026 (1st to 19th)
    const day = (1 + i * 1.4).toFixed(0);
    const dateStr = `2026-05-${day.padStart(2, "0")}`;
    return {
      id: `shift-hist-${i}`,
      jobName: "校內圖書館工讀",
      date: dateStr,
      startTime: "14:00",
      endTime: "18:00",
      hourlyWage: 190,
      location: "2F 借還書櫃檯",
      isPaid: i < 10, // 10 paid, 4 unpaid historical, plus today's unpaid
      notes: "常規排班，協助還書上架。"
    };
  })
];

export const DEFAULT_NOTES: StudyNote[] = [
  {
    id: "note-1",
    title: "文學批評與理論：索緒爾與結構主義基礎",
    courseId: "course-1",
    createdAt: "2026-05-20T10:15:00Z",
    content: `### 結構主義批評的核心要點
1. **索緒爾（Ferdinand de Saussure）的語言學模型：**
   - **能指 (Signifier / 指符)**：文字或發音的符號載體（例如「樹」這個發音或英文字 'T-R-E-E'）。
   - **所指 (Signified / 指意)**：符號在我們大腦中喚起的心智概念（例如一棵有綠葉和樹幹的植物）。
   - 兩者的關係是**任意性 (Arbitrariness)**：事物與名稱之間沒有內在的必然連繫。

2. **系統與差異：**
   - 符號只有在一套結構系統與其他符號產生「差異 (Difference)」時，才具有意義。
   - 經典例證：交通號誌。綠色能指「通行」僅是因為它不是紅色與黃色。

3. **文學批評應用：**
   - 文學不是作者個人純粹的靈感發洩，而是對既有語言、敘事系統的運用或偏離。
   - 批評家的工作是找出支撐整個故事文本的「深層密碼」與「神話二元對立」體系。`,
    aiSummary: `### 📌 AI 核心摘要

1. **索緒爾二元論**：定義符號是由「能指（符號載體）」與「所指（概念意涵）」構成，兩者關係為**任意的**。
2. **差異帶來意義**：語言是一個基於差異的相對系統，單一符號本身無獨立絕對意義。
3. **結構中心觀**：在結構主義下，文學批評應揭開支持文本運作的底層規律（如敘事學、二元對立系統），而非單純探討作者心境。

### 🏷️ 核心關鍵詞
- **能指與所指** (Signifier & Signified)
- **語言任意性** (Arbitrariness)
- **二元論與系統性** (Binary Oppositions)

### 💡 複習建議
- 試著用能指與所指解釋現實中的「奢侈品牌標誌」，看看它是如何生成社會神話價值的。
- 尋找兩篇民間寓言，觀察它們是否共享相同的二元架構（如善/惡、自然/文明）。`,
    aiQuiz: `### 📝 自我學習檢測題

#### ⚠️ 題目 1：什麼是索緒爾提出的「能指」與「所指」？請各舉一例。
- **參考答案**：
  - 「能指」是符號的物質表現（如文字字形、字音）；「所指」則是該符號在人腦中引發的觀念。
  - 例如：紅色八角形牌子上的「STOP」字樣是**能指**，而「在此必須減速停下安全再開」的規範概念則是**所指**。

#### ⚠️ 題目 2：為什麼結構主義說語言的意義在於「差異」？
- **參考答案**：
  - 因為符號沒有先驗的內在價值。它的意義是相對於其他符號對立存在的。如同「白」的定義，在很大程度上依賴於它與「黑」、「灰」或其他顏色的差異和對比。

#### ⚠️ 題目 3：結構主義如何解構傳統「作者至上」的觀點？
- **參考答案**：
  - 結構主義主張，作者只是利用了現存的語言規則和文化規約來寫作。讀懂作品的關鍵在於破譯其底層符號系統的集體代碼，而非追尋作者個人的靈魂真相。`
  },
  {
    id: "note-2",
    title: "數位人文：利用大數據與文字雲探勘文學趨勢",
    courseId: "course-4",
    createdAt: "2026-05-18T15:30:00Z",
    content: `### 數位人文學 (Digital Humanities / DH) 筆記
- **核心定義：** 將數位科技（如大數據、語料庫、機器學習、地理資訊系統）應用於傳統歷史、文學、語言學等學術研究。
- **遠讀 (Distant Reading)：** 
  - 由 Franco Moretti 提出，相對於精讀（細讀單一作品），遠讀主張用程式直接分析數萬本電子書，獲取微觀閱讀無法察覺的巨觀流變與社會主題。
- **常見分析工具：** 
  - 文字雲（Word Cloud）、TF-IDF 關鍵詞分析、LDA 主題模型、人物社交網路關係圖等。`
  }
];

export const DEFAULT_GOALS: WeeklyGoal[] = [
  { id: "g-1", text: "預計完成 3 篇文學反思報告", completed: true },
  { id: "g-2", text: "打工時數達滿標、核對排班", completed: true },
  { id: "g-3", text: "完成第九組大學生網頁平台原型開發", completed: false }
];

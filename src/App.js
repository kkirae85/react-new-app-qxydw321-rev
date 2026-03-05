import React, { useState, useEffect } from 'react';

export default function App() {
  const daysOfWeek = ['일', '월', '화', '수', '목', '금', '토'];
  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(todayStr);

  // --- 데이터 상태 관리 ---
  const [routines, setRoutines] = useState(() => {
    const saved = localStorage.getItem('routine-pro-total');
    return saved ? JSON.parse(saved) : [
      { id: 1, text: '신길동 3922 재개발 뉴스 확인', completed: false, type: 'daily', days: ['월', '화', '수', '목', '금'], time: '09:00', emoji: '🏠' },
      { id: 2, text: '은우(Jayden)와 영어 대화 10분', completed: false, type: 'daily', days: ['월', '화', '수', '목', '금'], time: '20:00', emoji: '👦' },
      { id: 3, text: '아우디 Q7 에어필터 점검', completed: false, type: 'daily', days: ['토'], time: '14:00', emoji: '🚗' },
      { id: 4, text: '공복에 물 1잔 마시기', completed: false, type: 'daily', days: ['일', '월', '화', '수', '목', '금', '토'], time: '07:30', emoji: '💧' }
    ];
  });

  const [inputValue, setInputValue] = useState('');
  const [inputTime, setInputTime] = useState('');
  const [addType, setAddType] = useState('today');

  // --- 날짜 관련 계산 ---
  const getDayName = (dateString) => daysOfWeek[new Date(dateString).getDay()];
  
  // 선택된 날짜가 포함된 주의 일요일~토요일 구하기
  const getWeekDates = (dateString) => {
    const date = new Date(dateString);
    const day = date.getDay();
    const diff = date.getDate() - day;
    const startOfWeek = new Date(date.setDate(diff));
    const week = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      week.push(d.toISOString().split('T')[0]);
    }
    return week;
  };
  const currentWeekDates = getWeekDates(selectedDate);

  // 현재 날짜 기준 데이터 필터링
  const displayList = routines.filter(r => 
    (r.type === 'daily' && r.days.includes(getDayName(selectedDate))) || 
    (r.type === 'today' && r.date === selectedDate)
  );

  // --- 달성률 및 폭죽 효과 ---
  const totalTasks = displayList.length;
  const completedTasks = displayList.filter(r => r.completed).length;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  useEffect(() => {
    if (totalTasks > 0 && progressPercent === 100) {
      window.confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
    }
  }, [progressPercent, totalTasks]);

  // --- 알림 체크 로직 (1분마다) ---
  useEffect(() => {
    if ("Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission();
    }
    const timer = setInterval(() => {
      const now = new Date();
      const curTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      routines.forEach(r => {
        if (r.time === curTime && !r.completed && !r.notified) {
          new Notification(`[루틴] ${r.emoji} 할 시간!`, { body: r.text });
          r.notified = true;
        }
      });
    }, 30000);
    return () => clearInterval(timer);
  }, [routines]);

  useEffect(() => {
    localStorage.setItem('routine-pro-total', JSON.stringify(routines));
  }, [routines]);

  // --- 기능 함수 ---
  const addRoutine = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    const newRoutine = {
      id: Date.now(),
      text: inputValue,
      completed: false,
      type: addType,
      days: ['일', '월', '화', '수', '목', '금', '토'],
      date: addType === 'today' ? selectedDate : null,
      time: inputTime || null,
      emoji: addType === 'daily' ? '🔄' : '📌',
      notified: false
    };
    setRoutines([...routines, newRoutine]);
    setInputValue('');
    setInputTime('');
  };

  const toggleRoutine = (id) => {
    setRoutines(routines.map(r => r.id === id ? { ...r, completed: !r.completed } : r));
  };

  const deleteRoutine = (e, id) => {
    e.stopPropagation();
    setRoutines(routines.filter(r => r.id !== id));
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-slate-50 min-h-screen font-sans pb-44">
      <header className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-xl font-black text-indigo-600 tracking-tighter italic">ROUTINE MASTER</h1>
          <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="text-xs font-bold bg-white border border-slate-200 rounded-lg p-1 outline-none" />
        </div>
        
        {/* 주간 캘린더 바 (복구 완료!) */}
        <div className="flex justify-between bg-white p-3 rounded-2xl shadow-sm border border-slate-100 mb-6">
          {currentWeekDates.map((dateStr) => {
            const dateObj = new Date(dateStr);
            const isSelected = dateStr === selectedDate;
            return (
              <button key={dateStr} onClick={() => setSelectedDate(dateStr)} className={`flex flex-col items-center flex-1 py-2 rounded-xl transition-all ${isSelected ? 'bg-indigo-600 text-white shadow-lg scale-105' : 'text-slate-400 hover:bg-slate-50'}`}>
                <span className={`text-[10px] font-bold mb-1 ${isSelected ? 'text-indigo-100' : 'text-slate-400'}`}>{daysOfWeek[dateObj.getDay()]}</span>
                <span className="text-sm font-black">{dateObj.getDate()}</span>
              </button>
            );
          })}
        </div>

        {/* 달성률 프로그레스 바 */}
        <div className="bg-white p-5 rounded-3xl shadow-sm border border-indigo-50">
          <div className="flex justify-between items-end mb-3">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Progress</p>
              <h2 className="text-2xl font-black text-indigo-600">{progressPercent}%</h2>
            </div>
            <p className="text-xs font-bold text-slate-400">{completedTasks}/{totalTasks} 완료</p>
          </div>
          <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
            <div className="bg-indigo-500 h-full transition-all duration-700" style={{ width: `${progressPercent}%` }}></div>
          </div>
        </div>
      </header>

      {/* 루틴 리스트 (삭제 버튼 포함) */}
      <div className="space-y-3">
        {displayList.map(r => (
          <div key={r.id} onClick={() => toggleRoutine(r.id)} className={`flex items-center justify-between p-4 rounded-3xl cursor-pointer border transition-all ${r.completed ? 'bg-indigo-50 border-transparent opacity-60' : 'bg-white border-slate-100 shadow-sm'}`}>
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${r.completed ? 'bg-white' : 'bg-slate-50'}`}>{r.emoji}</div>
              <div className="flex flex-col">
                <span className={`text-sm font-bold ${r.completed ? 'line-through text-indigo-300' : 'text-slate-700'}`}>{r.text}</span>
                {r.time && <span className="text-[9px] text-indigo-400 font-bold">⏰ {r.time} 알림</span>}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={(e) => deleteRoutine(e, r.id)} className="text-slate-300 hover:text-red-400 p-1 font-bold">✕</button>
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${r.completed ? 'bg-indigo-500 border-indigo-500 shadow-md' : 'border-slate-200'}`}>
                {r.completed && <span className="text-white text-[10px]">✓</span>}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 하단 루틴 추가 폼 (시간 설정 포함) */}
      <div className="fixed bottom-6 left-0 right-0 px-6">
        <div className="max-w-md mx-auto bg-white p-5 rounded-3xl shadow-2xl border border-slate-200">
          <div className="flex gap-2 mb-3">
            <button onClick={() => setAddType('daily')} className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg ${addType === 'daily' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'}`}>매일 반복</button>
            <button onClick={() => setAddType('today')} className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg ${addType === 'today' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-400'}`}>이 날만</button>
          </div>
          <form onSubmit={addRoutine}>
            <div className="flex gap-2 mb-2">
              <input type="text" value={inputValue} onChange={(e) => setInputValue(e.target.value)} placeholder="할 일을 입력하세요" className="flex-1 bg-slate-50 p-3 rounded-2xl outline-none text-sm font-bold" />
              <input type="time" value={inputTime} onChange={(e) => setInputTime(e.target.value)} className="bg-slate-50 p-3 rounded-2xl outline-none text-sm font-bold text-indigo-600" />
            </div>
            <button type="submit" className="w-full bg-slate-800 text-white py-3 rounded-2xl font-black hover:bg-black transition-all">루틴 추가하기</button>
          </form>
        </div>
      </div>
    </div>
  );
}
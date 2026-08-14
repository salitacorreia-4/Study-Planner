import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Play, 
  Pause, 
  RotateCcw, 
  CheckCircle2, 
  Plus, 
  Clock, 
  Trash2, 
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { playChimeSound, sendBrowserNotification } from '../services/notifications';
import { updateStreak } from '../services/storage';

export default function DailyPlannerView({ sessions, onSaveSessions, onUpdateStreak }) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formSubject, setFormSubject] = useState('Computer Science');
  const [formTopic, setFormTopic] = useState('');
  const [formTimeBlock, setFormTimeBlock] = useState('09:00 - 10:00');
  const [formDuration, setFormDuration] = useState(60);

  const [pomodoroMode, setPomodoroMode] = useState('work');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  useEffect(() => {
    let interval = null;
    if (isTimerRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isTimerRunning) {
      setIsTimerRunning(false);
      playChimeSound();
      confetti({ particleCount: 100, spread: 70 });

      if (pomodoroMode === 'work') {
        sendBrowserNotification('🎉 Focus Session Completed!', {
          body: 'Great work! Take a 5-minute break now.',
        });
        const newStreak = updateStreak(25);
        if (onUpdateStreak) onUpdateStreak(newStreak);
        setPomodoroMode('break');
        setTimeLeft(5 * 60);
      } else {
        sendBrowserNotification('☕ Break Time Over!', {
          body: 'Ready for another focus session?',
        });
        setPomodoroMode('work');
        setTimeLeft(25 * 60);
      }
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timeLeft, pomodoroMode, onUpdateStreak]);

  const toggleTimer = () => {
    setIsTimerRunning(!isTimerRunning);
  };

  const resetTimer = () => {
    setIsTimerRunning(false);
    setTimeLeft(pomodoroMode === 'work' ? 25 * 60 : 5 * 60);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAddSession = (e) => {
    e.preventDefault();
    const newSession = {
      id: `sess-${Date.now()}`,
      subject: formSubject,
      topic: formTopic,
      timeBlock: formTimeBlock,
      durationMinutes: parseInt(formDuration) || 60,
      completed: false,
      date: new Date().toISOString().split('T')[0]
    };
    onSaveSessions([...sessions, newSession]);
    setFormTopic('');
    setIsModalOpen(false);
  };

  const handleToggleSession = (id) => {
    const updated = sessions.map(s => {
      if (s.id === id) {
        const nextState = !s.completed;
        if (nextState) {
          confetti({ particleCount: 50, spread: 50 });
          playChimeSound();
          const newStreak = updateStreak(s.durationMinutes);
          if (onUpdateStreak) onUpdateStreak(newStreak);
        }
        return { ...s, completed: nextState };
      }
      return s;
    });
    onSaveSessions(updated);
  };

  const handleDeleteSession = (id) => {
    onSaveSessions(sessions.filter(s => s.id !== id));
  };

  const totalMinutesPlanned = sessions.reduce((acc, s) => acc + s.durationMinutes, 0);
  const totalMinutesDone = sessions.filter(s => s.completed).reduce((acc, s) => acc + s.durationMinutes, 0);

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 glass-panel p-5 rounded-2xl border border-[#354230]">
        <div>
          <h1 className="text-2xl font-bold text-[#F5F2EB] font-display flex items-center gap-2">
            <Calendar className="w-6 h-6 text-[#8A9A86]" /> Daily Study Planner & Pomodoro
          </h1>
          <p className="text-xs text-[#C5C0B3]">Structure your day in time blocks and boost focus</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-[#4B382A] hover:bg-[#36281E] text-[#D4A373] font-semibold text-xs transition border border-[#D4A373]/30 flex items-center gap-2 shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add Study Slot
        </button>
      </div>

      {/* Two Column Layout: Pomodoro Timer Widget vs Sessions Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Integrated Pomodoro Timer Widget (4 cols) */}
        <div className="lg:col-span-4 glass-panel p-6 rounded-2xl border border-[#354230] bg-[#232B20] text-center space-y-6">
          <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D4A373]">
            <Clock className="w-4 h-4" /> Focus Pomodoro Timer
          </div>

          {/* Mode Switcher */}
          <div className="flex justify-center gap-2 p-1 bg-[#1C2419] rounded-xl border border-[#354230] max-w-xs mx-auto">
            <button
              onClick={() => { setPomodoroMode('work'); setIsTimerRunning(false); setTimeLeft(25 * 60); }}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition ${
                pomodoroMode === 'work' ? 'bg-[#4B382A] text-[#D4A373]' : 'text-[#8A9A86] hover:text-[#F5F2EB]'
              }`}
            >
              Study (25m)
            </button>
            <button
              onClick={() => { setPomodoroMode('break'); setIsTimerRunning(false); setTimeLeft(5 * 60); }}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition ${
                pomodoroMode === 'break' ? 'bg-[#354230] text-[#F5F2EB]' : 'text-[#8A9A86] hover:text-[#F5F2EB]'
              }`}
            >
              Break (5m)
            </button>
          </div>

          {/* Timer Display */}
          <div className="py-6">
            <span className="text-6xl font-extrabold text-[#F5F2EB] font-mono tracking-tight">
              {formatTime(timeLeft)}
            </span>
            <p className="text-xs text-[#8A9A86] mt-2 font-medium">
              {pomodoroMode === 'work' ? '🧠 Deep Focus Mode' : '☕ Relax & Recharge'}
            </p>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={toggleTimer}
              className={`px-6 py-3 rounded-xl font-bold text-xs transition border flex items-center gap-2 ${
                isTimerRunning
                  ? 'bg-[#354230] hover:bg-[#2A3427] text-[#F5F2EB] border-[#8A9A86]/40'
                  : 'bg-[#4B382A] hover:bg-[#36281E] text-[#D4A373] border-[#D4A373]/30'
              }`}
            >
              {isTimerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isTimerRunning ? 'Pause' : 'Start Focus'}
            </button>
            
            <button
              onClick={resetTimer}
              className="p-3 rounded-xl bg-[#273224] hover:bg-[#354230] text-[#8A9A86] hover:text-[#F5F2EB] border border-[#354230] transition"
              title="Reset Timer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Summary Box */}
          <div className="p-3 rounded-xl bg-[#1C2419] border border-[#354230] text-xs text-[#8A9A86] flex justify-between items-center">
            <span>Planned Today:</span>
            <span className="font-mono font-bold text-[#D4A373]">{totalMinutesDone} / {totalMinutesPlanned} mins</span>
          </div>
        </div>

        {/* Right Column: Timeline & Checklist (8 cols) */}
        <div className="lg:col-span-8 glass-panel p-6 rounded-2xl border border-[#354230] space-y-4">
          <div className="flex items-center justify-between border-b border-[#354230] pb-3">
            <h2 className="text-base font-bold text-[#F5F2EB] font-display">Time-Blocked Schedule</h2>
            <span className="text-xs font-semibold text-[#8A9A86]">{sessions.length} Slots</span>
          </div>

          <div className="space-y-2.5">
            {sessions.length === 0 ? (
              <div className="p-12 text-center text-[#8A9A86] text-xs">
                No slots added for today. Click "Add Study Slot" or generate an AI schedule.
              </div>
            ) : (
              sessions.map(sess => (
                <div
                  key={sess.id}
                  className={`p-4 rounded-2xl border transition flex items-center justify-between ${
                    sess.completed
                      ? 'bg-[#1C2419]/60 border-[#273224] opacity-60'
                      : 'bg-[#273224] border-[#354230] hover:border-[#8A9A86]'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => handleToggleSession(sess.id)}
                      className={`p-2 rounded-xl border transition ${
                        sess.completed
                          ? 'bg-[#354230] border-[#8A9A86] text-[#D4A373]'
                          : 'border-[#4B382A] text-[#8A9A86]'
                      }`}
                    >
                      <CheckCircle2 className="w-5 h-5" />
                    </button>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[#F5F2EB] font-display">{sess.subject}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-[#1C2419] text-[#D4A373] font-mono">
                          {sess.timeBlock}
                        </span>
                      </div>
                      <p className={`text-xs text-[#C5C0B3] mt-1 ${sess.completed ? 'line-through text-[#8A9A86]' : ''}`}>
                        {sess.topic}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono font-bold text-[#D4A373]">{sess.durationMinutes} min</span>
                    <button
                      onClick={() => handleDeleteSession(sess.id)}
                      className="p-1.5 rounded-lg text-[#8A9A86] hover:text-rose-400 hover:bg-[#354230] transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* ADD SESSION MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md p-6 glass-panel rounded-2xl border border-[#354230] shadow-2xl bg-[#232B20]">
            <div className="flex items-center justify-between border-b border-[#354230] pb-3 mb-4">
              <h3 className="text-lg font-bold text-[#F5F2EB] font-display">Add Study Slot</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-[#8A9A86] hover:text-[#F5F2EB]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSession} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#C5C0B3] mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={formSubject}
                  onChange={(e) => setFormSubject(e.target.value)}
                  placeholder="e.g. Mathematics"
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#C5C0B3] mb-1">Topic / Objective</label>
                <input
                  type="text"
                  required
                  value={formTopic}
                  onChange={(e) => setFormTopic(e.target.value)}
                  placeholder="e.g. Practice Integration Problems"
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#C5C0B3] mb-1">Time Block</label>
                  <input
                    type="text"
                    required
                    value={formTimeBlock}
                    onChange={(e) => setFormTimeBlock(e.target.value)}
                    placeholder="14:00 - 15:30"
                    className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#C5C0B3] mb-1">Duration (Mins)</label>
                  <input
                    type="number"
                    required
                    min="15"
                    max="300"
                    value={formDuration}
                    onChange={(e) => setFormDuration(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#354230] text-[#C5C0B3] hover:bg-[#354230] text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#4B382A] hover:bg-[#36281E] text-[#D4A373] text-xs font-semibold border border-[#D4A373]/30"
                >
                  Save Slot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

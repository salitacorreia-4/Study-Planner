import React from 'react';
import { 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  BookOpen, 
  Sparkles, 
  Calendar, 
  ArrowRight, 
  Flame, 
  Play, 
  CheckSquare,
  TrendingUp,
  FileText
} from 'lucide-react';

export default function DashboardView({ 
  notes, 
  assignments, 
  sessions, 
  dueTodayList, 
  setActiveTab, 
  onToggleSession, 
  onMarkAssignmentSubmitted 
}) {
  const todayStr = new Date().toISOString().split('T')[0];

  const completedSessions = sessions.filter(s => s.completed).length;
  const totalSessions = sessions.length;
  const progressPercent = totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;

  const pendingAssignments = assignments.filter(a => a.status !== 'Submitted');
  const recentNotes = notes.slice(0, 3);

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      
      {/* 🚨 URGENT SUBMISSION BANNER - Cafe Noir & Tan Warning Accent */}
      {dueTodayList.length > 0 && (
        <div className="relative overflow-hidden rounded-2xl bg-[#36281E] border border-[#D4A373]/40 p-5 shadow-lg">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-[#4B382A] border border-[#D4A373]/40 rounded-xl text-[#D4A373] shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#D4A373] text-[#1C2419] uppercase tracking-wider">
                    Due Today
                  </span>
                  <h3 className="text-lg font-bold text-[#F5F2EB] font-display">
                    {dueTodayList.length} Submission{dueTodayList.length > 1 ? 's' : ''} Scheduled Today
                  </h3>
                </div>
                <p className="text-xs text-[#C5C0B3] mt-1">
                  Assignments requiring completion today. Mark as submitted when done.
                </p>
                
                <div className="mt-3 flex flex-wrap gap-2">
                  {dueTodayList.map(asgn => (
                    <div key={asgn.id} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#273224] border border-[#354230] text-xs text-[#F5F2EB]">
                      <span className="font-semibold text-[#D4A373]">{asgn.title}</span>
                      <span className="text-[#8A9A86]">({asgn.subject})</span>
                      <span className="px-1.5 py-0.5 rounded bg-[#4B382A] text-[#F5F2EB] font-mono text-[10px]">
                        Due {asgn.dueTime}
                      </span>
                      <button
                        onClick={() => onMarkAssignmentSubmitted(asgn.id)}
                        className="ml-2 text-[#8A9A86] hover:text-[#D4A373] hover:underline flex items-center gap-1 font-semibold"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Submit
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('assignments')}
              className="shrink-0 px-4 py-2.5 rounded-xl bg-[#D4A373] hover:bg-[#C89660] text-[#1C2419] text-xs font-bold transition flex items-center gap-2 shadow-sm"
            >
              View Assignments <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Hero Welcome Banner */}
      <div className="relative rounded-2xl glass-panel p-6 border border-[#354230] bg-[#232B20]">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#354230] text-[#D4A373] border border-[#8A9A86]/20">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
              </span>
              <span className="text-xs text-[#8A9A86]">Welcome Back</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F2EB] font-display tracking-tight">
              Focus, Structure, and Achieve
            </h1>
            <p className="text-xs text-[#C5C0B3] mt-1 max-w-xl">
              Clean academic planning with AI schedule synthesis, note summaries, and deadline tracking.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setActiveTab('ai-tools')}
              className="px-4 py-3 rounded-xl bg-[#4B382A] hover:bg-[#36281E] text-[#D4A373] font-semibold text-xs transition border border-[#D4A373]/30 flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-[#D4A373]" />
              Generate AI Schedule
            </button>
            <button
              onClick={() => setActiveTab('planner')}
              className="px-4 py-3 rounded-xl bg-[#354230] hover:bg-[#2A3427] text-[#F5F2EB] font-semibold text-xs transition flex items-center gap-2 border border-[#8A9A86]/30"
            >
              <Play className="w-4 h-4 text-[#8A9A86]" />
              Start Focus Timer
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Today Progress */}
        <div className="glass-panel p-5 rounded-2xl border border-[#354230]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#8A9A86]">Today's Progress</span>
            <div className="p-2 rounded-xl bg-[#354230] text-[#D4A373]">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-[#F5F2EB] font-display">{progressPercent}%</span>
            <span className="text-xs text-[#8A9A86]">{completedSessions}/{totalSessions} sessions</span>
          </div>
          <div className="w-full bg-[#1C2419] h-2 rounded-full mt-3 overflow-hidden">
            <div 
              className="bg-[#D4A373] h-full rounded-full transition-all duration-500" 
              style={{ width: `${progressPercent}%` }} 
            />
          </div>
        </div>

        {/* Pending Assignments */}
        <div className="glass-panel p-5 rounded-2xl border border-[#354230]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#8A9A86]">Pending Assignments</span>
            <div className="p-2 rounded-xl bg-[#4B382A] text-[#D4A373]">
              <CheckSquare className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-[#F5F2EB] font-display">{pendingAssignments.length}</span>
            <span className="text-xs text-[#D4A373] font-semibold">{dueTodayList.length} due today</span>
          </div>
          <p className="text-[11px] text-[#C5C0B3] mt-2">Active tasks requiring submission</p>
        </div>

        {/* Stored Notes */}
        <div className="glass-panel p-5 rounded-2xl border border-[#354230]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#8A9A86]">Stored Notes</span>
            <div className="p-2 rounded-xl bg-[#354230] text-[#8A9A86]">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-[#F5F2EB] font-display">{notes.length}</span>
            <span className="text-xs text-[#8A9A86] font-semibold">AI Decks Ready</span>
          </div>
          <p className="text-[11px] text-[#C5C0B3] mt-2">Organized study notes & decks</p>
        </div>

        {/* Study Streak */}
        <div className="glass-panel p-5 rounded-2xl border border-[#354230]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#8A9A86]">Study Streak</span>
            <div className="p-2 rounded-xl bg-[#4B382A] text-[#D4A373]">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-[#D4A373] font-display">5 Days</span>
            <span className="text-xs text-[#D4A373] font-semibold">🔥 Active</span>
          </div>
          <p className="text-[11px] text-[#C5C0B3] mt-2">Daily consistency multiplier</p>
        </div>

      </div>

      {/* Main Grid: Today Planner & Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Planner Column (2 cols) */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-[#354230] space-y-4">
          <div className="flex items-center justify-between border-b border-[#354230] pb-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#8A9A86]" />
              <h2 className="text-base font-bold text-[#F5F2EB] font-display">Today's Schedule</h2>
            </div>
            <button
              onClick={() => setActiveTab('planner')}
              className="text-xs text-[#D4A373] hover:underline font-semibold flex items-center gap-1"
            >
              Open Planner <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2.5">
            {sessions.length === 0 ? (
              <div className="p-6 text-center text-[#8A9A86] text-xs">
                No sessions planned for today. Add sessions in Planner or AI Generator.
              </div>
            ) : (
              sessions.map((sess) => (
                <div
                  key={sess.id}
                  onClick={() => onToggleSession(sess.id)}
                  className={`p-3.5 rounded-xl border transition cursor-pointer flex items-center justify-between ${
                    sess.completed
                      ? 'bg-[#1C2419]/60 border-[#273224] text-[#8A9A86] line-through'
                      : 'bg-[#273224] border-[#354230] hover:border-[#8A9A86]/50 text-[#F5F2EB]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <button className={`p-1.5 rounded-lg border transition ${
                      sess.completed ? 'bg-[#354230] border-[#8A9A86] text-[#D4A373]' : 'border-[#4B382A] text-[#8A9A86]'
                    }`}>
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-[#F5F2EB]">{sess.subject}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-[#1C2419] text-[#D4A373] font-mono">
                          {sess.timeBlock}
                        </span>
                      </div>
                      <p className="text-xs text-[#C5C0B3] mt-0.5">{sess.topic}</p>
                    </div>
                  </div>

                  <span className="text-xs text-[#D4A373] font-mono font-medium">
                    {sess.durationMinutes} min
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Deadlines & Quick Notes Column (1 col) */}
        <div className="space-y-6">
          
          {/* Urgent Deadlines */}
          <div className="glass-panel p-5 rounded-2xl border border-[#354230] space-y-3">
            <div className="flex items-center justify-between border-b border-[#354230] pb-3">
              <h3 className="text-sm font-bold text-[#F5F2EB] font-display flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#D4A373]" /> Urgent Deadlines
              </h3>
              <button
                onClick={() => setActiveTab('assignments')}
                className="text-xs text-[#D4A373] hover:underline font-semibold"
              >
                View All
              </button>
            </div>

            <div className="space-y-2">
              {pendingAssignments.slice(0, 3).map((asgn) => (
                <div key={asgn.id} className="p-3 rounded-xl bg-[#273224] border border-[#354230] flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-semibold text-[#F5F2EB]">{asgn.title}</h4>
                    <p className="text-[11px] text-[#8A9A86]">{asgn.subject} • Due {asgn.dueDate}</p>
                  </div>
                  <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                    asgn.dueDate === todayStr ? 'bg-[#4B382A] text-[#D4A373] border border-[#D4A373]/30' : 'bg-[#1C2419] text-[#C5C0B3]'
                  }`}>
                    {asgn.dueDate === todayStr ? 'Today' : asgn.dueDate}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Notes Widget */}
          <div className="glass-panel p-5 rounded-2xl border border-[#354230] space-y-3">
            <div className="flex items-center justify-between border-b border-[#354230] pb-3">
              <h3 className="text-sm font-bold text-[#F5F2EB] font-display flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#8A9A86]" /> Stored Notes
              </h3>
              <button
                onClick={() => setActiveTab('notes')}
                className="text-xs text-[#D4A373] hover:underline font-semibold"
              >
                Notes Library
              </button>
            </div>

            <div className="space-y-2">
              {recentNotes.map(n => (
                <div 
                  key={n.id} 
                  onClick={() => setActiveTab('notes')}
                  className="p-2.5 rounded-xl bg-[#273224] hover:bg-[#354230] border border-[#354230] transition cursor-pointer flex items-center justify-between"
                >
                  <span className="text-xs text-[#F5F2EB] font-medium truncate max-w-[180px]">{n.title}</span>
                  <span className="text-[10px] text-[#D4A373] font-medium">{n.subject}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

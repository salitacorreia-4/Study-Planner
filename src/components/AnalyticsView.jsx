import React from 'react';
import { 
  BarChart3, 
  Flame, 
  Clock, 
  CheckCircle2, 
  Award, 
  TrendingUp, 
  PieChart as PieIcon,
  Zap
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

export default function AnalyticsView({ streakData, sessions, assignments, notes }) {
  const weeklyData = [
    { day: 'Mon', hours: 3.5 },
    { day: 'Tue', hours: 4.0 },
    { day: 'Wed', hours: 5.2 },
    { day: 'Thu', hours: 2.8 },
    { day: 'Fri', hours: 4.5 },
    { day: 'Sat', hours: 6.0 },
    { day: 'Sun', hours: 3.0 }
  ];

  const subjectTimeMap = {};
  sessions.forEach(s => {
    subjectTimeMap[s.subject] = (subjectTimeMap[s.subject] || 0) + s.durationMinutes;
  });

  const pieData = Object.keys(subjectTimeMap).map(subj => ({
    name: subj,
    value: subjectTimeMap[subj]
  }));

  // Palette colors for charts: Tan, Moss Green, Cafe Noir accent, Bone
  const COLORS = ['#D4A373', '#8A9A86', '#4B382A', '#A5B4A1', '#E6C5A2'];

  const completedSessionsCount = sessions.filter(s => s.completed).length;
  const submittedAssignmentsCount = assignments.filter(a => a.status === 'Submitted').length;
  const totalAssignmentsCount = assignments.length;
  const assignmentRate = totalAssignmentsCount > 0 ? Math.round((submittedAssignmentsCount / totalAssignmentsCount) * 100) : 100;

  const productivityScore = Math.min(100, Math.round((completedSessionsCount * 15) + (assignmentRate * 0.4) + ((streakData?.streak || 1) * 5)));

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 glass-panel p-5 rounded-2xl border border-[#354230]">
        <div>
          <h1 className="text-2xl font-bold text-[#F5F2EB] font-display flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-[#8A9A86]" /> Progress & Productivity Analytics
          </h1>
          <p className="text-xs text-[#C5C0B3]">Comprehensive study insights, streaks, and subject distribution</p>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#354230] border border-[#8A9A86]/30 text-[#D4A373] text-xs font-bold">
          <Zap className="w-4 h-4 text-[#D4A373]" /> Productivity Index: {productivityScore}/100
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Streak */}
        <div className="glass-panel p-5 rounded-2xl border border-[#354230] flex items-center gap-4">
          <div className="p-3.5 bg-[#4B382A] border border-[#D4A373]/30 rounded-2xl text-[#D4A373]">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-[#8A9A86]">Active Streak</span>
            <h3 className="text-2xl font-bold text-[#F5F2EB] font-display">{streakData?.streak || 0} Days</h3>
            <p className="text-[10px] text-[#D4A373] mt-0.5">Top 5% Consistent Learner</p>
          </div>
        </div>

        {/* Total Minutes Studied */}
        <div className="glass-panel p-5 rounded-2xl border border-[#354230] flex items-center gap-4">
          <div className="p-3.5 bg-[#354230] border border-[#8A9A86]/30 rounded-2xl text-[#8A9A86]">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-[#8A9A86]">Total Study Time</span>
            <h3 className="text-2xl font-bold text-[#F5F2EB] font-display">
              {Math.round((streakData?.totalMinutesStudied || 0) / 60 * 10) / 10} hrs
            </h3>
            <p className="text-[10px] text-[#8A9A86] mt-0.5">{streakData?.totalMinutesStudied || 0} mins logged</p>
          </div>
        </div>

        {/* Completed Sessions */}
        <div className="glass-panel p-5 rounded-2xl border border-[#354230] flex items-center gap-4">
          <div className="p-3.5 bg-[#354230] border border-[#8A9A86]/30 rounded-2xl text-[#8A9A86]">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-[#8A9A86]">Sessions Finished</span>
            <h3 className="text-2xl font-bold text-[#F5F2EB] font-display">{completedSessionsCount}</h3>
            <p className="text-[10px] text-[#8A9A86] mt-0.5">Focus slots completed</p>
          </div>
        </div>

        {/* Submission Rate */}
        <div className="glass-panel p-5 rounded-2xl border border-[#354230] flex items-center gap-4">
          <div className="p-3.5 bg-[#4B382A] border border-[#D4A373]/30 rounded-2xl text-[#D4A373]">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-[#8A9A86]">Assignment Rate</span>
            <h3 className="text-2xl font-bold text-[#F5F2EB] font-display">{assignmentRate}%</h3>
            <p className="text-[10px] text-[#D4A373] mt-0.5">{submittedAssignmentsCount} of {totalAssignmentsCount} submitted</p>
          </div>
        </div>

      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Weekly Activity Bar Chart (7 cols) */}
        <div className="lg:col-span-7 glass-panel p-6 rounded-2xl border border-[#354230] space-y-4">
          <div className="flex items-center justify-between border-b border-[#354230] pb-3">
            <h3 className="text-base font-bold text-[#F5F2EB] font-display flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#8A9A86]" /> Weekly Study Time Breakdown (Hours)
            </h3>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <XAxis dataKey="day" stroke="#8A9A86" fontSize={12} tickLine={false} />
                <YAxis stroke="#8A9A86" fontSize={12} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#232B20', borderColor: '#354230', borderRadius: '12px', color: '#F5F2EB' }}
                />
                <Bar dataKey="hours" fill="#D4A373" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Subject Breakdown Pie Chart (5 cols) */}
        <div className="lg:col-span-5 glass-panel p-6 rounded-2xl border border-[#354230] space-y-4">
          <div className="flex items-center justify-between border-b border-[#354230] pb-3">
            <h3 className="text-base font-bold text-[#F5F2EB] font-display flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-[#D4A373]" /> Subject Time Share
            </h3>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#232B20', borderColor: '#354230', borderRadius: '12px', color: '#F5F2EB' }}
                    formatter={(val) => `${val} mins`}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-xs text-[#8A9A86]">No subject data available</p>
            )}
          </div>

          <div className="flex flex-wrap gap-2 justify-center">
            {pieData.map((pd, i) => (
              <div key={pd.name} className="flex items-center gap-1.5 text-xs text-[#C5C0B3]">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                <span>{pd.name} ({pd.value}m)</span>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}

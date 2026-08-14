import React from 'react';
import { 
  BookOpen, 
  CheckSquare, 
  Calendar, 
  Sparkles, 
  BarChart3, 
  Flame, 
  LayoutDashboard,
  Settings,
  BellRing
} from 'lucide-react';
import { requestNotificationPermission } from '../services/notifications';

export default function Navbar({ 
  activeTab, 
  setActiveTab, 
  streakData, 
  dueTodayCount, 
  onOpenAISettings 
}) {
  const handleNotifyRequest = async () => {
    const res = await requestNotificationPermission();
    if (res.granted) {
      alert('🔔 Web Notifications Enabled! You will be notified on submission days.');
    } else {
      alert('Notification permission was blocked or not allowed in browser settings.');
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'notes', label: 'Notes', icon: BookOpen },
    { 
      id: 'assignments', 
      label: 'Assignments', 
      icon: CheckSquare, 
      badge: dueTodayCount > 0 ? `${dueTodayCount} Due Today` : null 
    },
    { id: 'planner', label: 'Daily Planner', icon: Calendar },
    { id: 'ai-tools', label: 'AI Generator', icon: Sparkles, highlight: true },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 }
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#232B20]/90 border-b border-[#354230] backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <div 
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="p-2 bg-[#4B382A] border border-[#D4A373]/30 rounded-xl group-hover:bg-[#36281E] transition">
              <Sparkles className="w-5 h-5 text-[#D4A373]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg text-[#F5F2EB] tracking-tight font-display">StudyPlanner</span>
                <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-[#4B382A] text-[#D4A373] border border-[#D4A373]/20">AI</span>
              </div>
              <p className="text-[10px] text-[#8A9A86] font-medium">Warm Minimal Assistant</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                    isActive
                      ? 'bg-[#354230] text-[#F5F2EB] border border-[#8A9A86]/40 shadow-sm'
                      : item.highlight
                      ? 'text-[#D4A373] hover:bg-[#354230]/60'
                      : 'text-[#C5C0B3] hover:text-[#F5F2EB] hover:bg-[#2A3427]'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#D4A373]' : item.highlight ? 'text-[#D4A373]' : 'text-[#8A9A86]'}`} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="ml-1 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-[#4B382A] text-[#D4A373] border border-[#D4A373]/40">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action Widgets */}
          <div className="flex items-center gap-3">
            {/* Streak Counter */}
            <div 
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#354230] border border-[#8A9A86]/30 text-[#D4A373] text-xs font-bold shadow-sm"
              title="Daily Study Streak"
            >
              <Flame className="w-4 h-4 text-[#D4A373]" />
              <span>{streakData?.streak || 0} Day Streak</span>
            </div>

            {/* Notification Request */}
            <button
              onClick={handleNotifyRequest}
              className="p-2 rounded-xl text-[#8A9A86] hover:text-[#F5F2EB] hover:bg-[#354230] border border-[#354230] transition"
              title="Enable Submission Notifications"
            >
              <BellRing className="w-4 h-4" />
            </button>

            {/* AI Settings Trigger */}
            <button
              onClick={onOpenAISettings}
              className="p-2 rounded-xl text-[#8A9A86] hover:text-[#F5F2EB] hover:bg-[#354230] border border-[#354230] transition"
              title="Configure AI Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="md:hidden flex items-center justify-around py-2 px-1 border-t border-[#354230] bg-[#1C2419] overflow-x-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`p-2 rounded-lg flex flex-col items-center gap-1 text-[11px] font-medium transition ${
                isActive ? 'text-[#D4A373] bg-[#354230]' : 'text-[#8A9A86]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
}

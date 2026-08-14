import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import DashboardView from './components/DashboardView';
import NotesView from './components/NotesView';
import AssignmentsView from './components/AssignmentsView';
import DailyPlannerView from './components/DailyPlannerView';
import AIToolsView from './components/AIToolsView';
import AnalyticsView from './components/AnalyticsView';
import AISettingsModal from './components/AISettingsModal';

import { 
  getNotes, 
  saveNotes, 
  getAssignments, 
  saveAssignments, 
  getPlannerSessions, 
  savePlannerSessions, 
  getStreakData,
  updateStreak
} from './services/storage';

import { checkTodaySubmissionsAndNotify } from './services/notifications';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  const [notes, setNotes] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [streakData, setStreakData] = useState({ streak: 0, totalMinutesStudied: 0 });
  const [dueTodayList, setDueTodayList] = useState([]);

  const [isAISettingsOpen, setIsAISettingsOpen] = useState(false);

  useEffect(() => {
    const loadedNotes = getNotes();
    const loadedAssignments = getAssignments();
    const loadedSessions = getPlannerSessions();
    const loadedStreak = getStreakData();

    setNotes(loadedNotes);
    setAssignments(loadedAssignments);
    setSessions(loadedSessions);
    setStreakData(loadedStreak);

    const dueToday = checkTodaySubmissionsAndNotify(loadedAssignments);
    setDueTodayList(dueToday);
  }, []);

  const handleSaveNotes = (updatedNotes) => {
    setNotes(updatedNotes);
    saveNotes(updatedNotes);
  };

  const handleSaveAssignments = (updatedAssignments) => {
    setAssignments(updatedAssignments);
    saveAssignments(updatedAssignments);
    const dueToday = checkTodaySubmissionsAndNotify(updatedAssignments);
    setDueTodayList(dueToday);
  };

  const handleSaveSessions = (updatedSessions) => {
    setSessions(updatedSessions);
    savePlannerSessions(updatedSessions);
  };

  const handleToggleSession = (id) => {
    const updated = sessions.map(s => {
      if (s.id === id) {
        const nextState = !s.completed;
        if (nextState) {
          const newStreak = updateStreak(s.durationMinutes);
          setStreakData(newStreak);
        }
        return { ...s, completed: nextState };
      }
      return s;
    });
    handleSaveSessions(updated);
  };

  const handleMarkAssignmentSubmitted = (id) => {
    const updated = assignments.map(a => a.id === id ? { ...a, status: 'Submitted' } : a);
    handleSaveAssignments(updated);
  };

  const handleApplyGeneratedSchedule = (newAISessions) => {
    const combined = [...sessions, ...newAISessions];
    handleSaveSessions(combined);
  };

  return (
    <div className="min-h-screen bg-[#1C2419] text-[#F5F2EB] flex flex-col font-sans selection:bg-[#D4A373] selection:text-[#1C2419]">
      
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        streakData={streakData}
        dueTodayCount={dueTodayList.length}
        onOpenAISettings={() => setIsAISettingsOpen(true)}
      />

      {/* Main Content View Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeTab === 'dashboard' && (
          <DashboardView
            notes={notes}
            assignments={assignments}
            sessions={sessions}
            dueTodayList={dueTodayList}
            setActiveTab={setActiveTab}
            onToggleSession={handleToggleSession}
            onMarkAssignmentSubmitted={handleMarkAssignmentSubmitted}
          />
        )}

        {activeTab === 'notes' && (
          <NotesView
            notes={notes}
            onSaveNotes={handleSaveNotes}
          />
        )}

        {activeTab === 'assignments' && (
          <AssignmentsView
            assignments={assignments}
            onSaveAssignments={handleSaveAssignments}
          />
        )}

        {activeTab === 'planner' && (
          <DailyPlannerView
            sessions={sessions}
            onSaveSessions={handleSaveSessions}
            onUpdateStreak={setStreakData}
          />
        )}

        {activeTab === 'ai-tools' && (
          <AIToolsView
            notes={notes}
            onApplyGeneratedSchedule={handleApplyGeneratedSchedule}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView
            streakData={streakData}
            sessions={sessions}
            assignments={assignments}
            notes={notes}
          />
        )}
      </main>

      {/* AI Settings Modal */}
      <AISettingsModal
        isOpen={isAISettingsOpen}
        onClose={() => setIsAISettingsOpen(false)}
      />

      {/* Footer */}
      <footer className="border-t border-[#354230] bg-[#1C2419] py-6 text-center text-xs text-[#8A9A86]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>🌿 Study Planner AI — Earthy Minimal Palette (Cafe Noir, Kombu Green, Moss Green, Tan, Bone)</span>
          <span className="text-[#D4A373] font-mono">All Systems Operational</span>
        </div>
      </footer>

    </div>
  );
}

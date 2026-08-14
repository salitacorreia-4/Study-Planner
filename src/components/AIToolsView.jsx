import React, { useState } from 'react';
import { 
  Sparkles, 
  Calendar, 
  BookOpen, 
  Check, 
  Brain, 
  RotateCw, 
  ArrowRight, 
  Sliders
} from 'lucide-react';
import { generateAISchedule, generateNoteSummaryAndFlashcards } from '../services/aiService';
import { getAISettings } from '../services/storage';

export default function AIToolsView({ notes, onApplyGeneratedSchedule, setActiveTab }) {
  const [activeTabSub, setActiveTabSub] = useState('schedule');

  // Schedule Form State
  const [examDate, setExamDate] = useState(
    new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0]
  );
  const [selectedSubjects, setSelectedSubjects] = useState(['Computer Science', 'Mathematics', 'Chemistry']);
  const [availableHours, setAvailableHours] = useState('4');
  const [preferences, setPreferences] = useState('Focus on problem solving and deep practice sessions.');
  const [isGeneratingSchedule, setIsGeneratingSchedule] = useState(false);
  const [generatedSchedule, setGeneratedSchedule] = useState(null);
  const [appliedSuccess, setAppliedSuccess] = useState(false);

  // Note Summarizer Form State
  const [selectedNoteId, setSelectedNoteId] = useState(notes[0]?.id || '');
  const [rawTextContent, setRawTextContent] = useState('');
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [summaryData, setSummaryData] = useState(null);
  const [flashcardIdx, setFlashcardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const handleGenerateSchedule = async (e) => {
    e.preventDefault();
    setIsGeneratingSchedule(true);
    setAppliedSuccess(false);

    const settings = getAISettings();
    const result = await generateAISchedule({
      subjects: selectedSubjects,
      examDate,
      availableHoursPerDay: availableHours,
      preferences
    }, settings.apiKey);

    setGeneratedSchedule(result);
    setIsGeneratingSchedule(false);
  };

  const handleApplyToPlanner = () => {
    if (!generatedSchedule || !generatedSchedule.sessions) return;
    onApplyGeneratedSchedule(generatedSchedule.sessions);
    setAppliedSuccess(true);
    setTimeout(() => {
      setActiveTab('planner');
    }, 1200);
  };

  const handleSummarizeNote = async () => {
    let title = 'Custom Text Summary';
    let text = rawTextContent;

    if (selectedNoteId) {
      const targetNote = notes.find(n => n.id === selectedNoteId);
      if (targetNote) {
        title = targetNote.title;
        text = targetNote.content;
      }
    }

    if (!text || text.trim().length < 10) {
      alert('Please select a note or enter content to summarize.');
      return;
    }

    setIsGeneratingSummary(true);
    setFlashcardIdx(0);
    setIsFlipped(false);

    const settings = getAISettings();
    const result = await generateNoteSummaryAndFlashcards(title, text, settings.apiKey);
    setSummaryData(result);
    setIsGeneratingSummary(false);
  };

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 glass-panel p-5 rounded-2xl border border-[#354230] bg-[#232B20]">
        <div>
          <h1 className="text-2xl font-bold text-[#F5F2EB] font-display flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-[#D4A373]" /> AI Generator Hub
          </h1>
          <p className="text-xs text-[#C5C0B3]">Generate optimized study schedules and instant note summaries</p>
        </div>

        {/* Sub tab navigation */}
        <div className="flex p-1 bg-[#1C2419] rounded-xl border border-[#354230]">
          <button
            onClick={() => setActiveTabSub('schedule')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 ${
              activeTabSub === 'schedule'
                ? 'bg-[#4B382A] text-[#D4A373]'
                : 'text-[#8A9A86] hover:text-[#F5F2EB]'
            }`}
          >
            <Calendar className="w-4 h-4" /> AI Schedule Generator
          </button>
          <button
            onClick={() => setActiveTabSub('summarizer')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 ${
              activeTabSub === 'summarizer'
                ? 'bg-[#354230] text-[#F5F2EB]'
                : 'text-[#8A9A86] hover:text-[#F5F2EB]'
            }`}
          >
            <Brain className="w-4 h-4" /> Note Summarizer & Deck
          </button>
        </div>
      </div>

      {/* TAB 1: AI STUDY SCHEDULE GENERATOR */}
      {activeTabSub === 'schedule' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Form Controls (5 cols) */}
          <div className="lg:col-span-5 glass-panel p-6 rounded-2xl border border-[#354230] space-y-4">
            <h2 className="text-lg font-bold text-[#F5F2EB] font-display flex items-center gap-2">
              <Sliders className="w-5 h-5 text-[#D4A373]" /> Schedule Parameters
            </h2>

            <form onSubmit={handleGenerateSchedule} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#C5C0B3] mb-1">
                  Target Exam / Submission Date
                </label>
                <input
                  type="date"
                  required
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl glass-input text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#C5C0B3] mb-1">
                  Available Study Hours Per Day
                </label>
                <select
                  value={availableHours}
                  onChange={(e) => setAvailableHours(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl glass-input text-xs bg-[#1C2419]"
                >
                  <option value="2">2 Hours / Day (Light)</option>
                  <option value="4">4 Hours / Day (Moderate)</option>
                  <option value="6">6 Hours / Day (Intensive)</option>
                  <option value="8">8 Hours / Day (Sprint Mode)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#C5C0B3] mb-1">
                  Subjects to Include (Comma Separated)
                </label>
                <input
                  type="text"
                  required
                  value={selectedSubjects.join(', ')}
                  onChange={(e) => setSelectedSubjects(e.target.value.split(',').map(s => s.trim()))}
                  className="w-full px-3 py-2.5 rounded-xl glass-input text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#C5C0B3] mb-1">
                  Study Preferences & Strategy
                </label>
                <textarea
                  rows={3}
                  value={preferences}
                  onChange={(e) => setPreferences(e.target.value)}
                  placeholder="e.g. Focus on problem sets, prefer morning sessions"
                  className="w-full px-3 py-2.5 rounded-xl glass-input text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={isGeneratingSchedule}
                className="w-full py-3 rounded-xl bg-[#4B382A] hover:bg-[#36281E] text-[#D4A373] font-bold text-xs transition border border-[#D4A373]/30 flex items-center justify-center gap-2"
              >
                {isGeneratingSchedule ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin" /> Synthesizing AI Schedule...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" /> Generate AI Schedule
                  </>
                )}
              </button>
            </form>
          </div>

          {/* AI Schedule Preview & Apply (7 cols) */}
          <div className="lg:col-span-7 glass-panel p-6 rounded-2xl border border-[#354230] space-y-4">
            <div className="flex items-center justify-between border-b border-[#354230] pb-3">
              <h2 className="text-lg font-bold text-[#F5F2EB] font-display">Generated Study Schedule</h2>
              {generatedSchedule && (
                <button
                  onClick={handleApplyToPlanner}
                  className="px-4 py-2 rounded-xl bg-[#354230] hover:bg-[#2A3427] text-[#D4A373] text-xs font-bold transition border border-[#8A9A86]/40 flex items-center gap-2"
                >
                  {appliedSuccess ? (
                    <>
                      <Check className="w-4 h-4 text-[#8A9A86]" /> Applied! Redirecting...
                    </>
                  ) : (
                    <>
                      Apply to Daily Planner <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              )}
            </div>

            {generatedSchedule ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-[#354230] border border-[#8A9A86]/30 text-xs text-[#F5F2EB]">
                  <span className="font-bold text-[#D4A373]">AI Overview: </span>
                  {generatedSchedule.planOverview}
                </div>

                <div className="space-y-2.5 max-h-[480px] overflow-y-auto pr-1">
                  {generatedSchedule.sessions?.map((sess, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-[#273224] border border-[#354230] flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-[#F5F2EB]">{sess.subject}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-[#1C2419] text-[#D4A373] font-mono">
                            {sess.timeBlock}
                          </span>
                        </div>
                        <p className="text-xs text-[#C5C0B3] mt-1">{sess.topic}</p>
                      </div>

                      <span className="text-xs font-mono font-bold text-[#D4A373]">{sess.durationMinutes}m</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="py-20 text-center text-[#8A9A86] space-y-2">
                <Calendar className="w-10 h-10 text-[#354230] mx-auto" />
                <p className="text-xs">Configure your parameters and click "Generate AI Schedule"</p>
              </div>
            )}
          </div>

        </div>
      )}

      {/* TAB 2: AI NOTE SUMMARIZER */}
      {activeTabSub === 'summarizer' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Note Selector & Input (5 cols) */}
          <div className="lg:col-span-5 glass-panel p-6 rounded-2xl border border-[#354230] space-y-4">
            <h2 className="text-lg font-bold text-[#F5F2EB] font-display flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#8A9A86]" /> Select Source Content
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#C5C0B3] mb-1">Pick Stored Note</label>
                <select
                  value={selectedNoteId}
                  onChange={(e) => setSelectedNoteId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl glass-input text-xs bg-[#1C2419]"
                >
                  <option value="">-- Or enter custom text below --</option>
                  {notes.map(n => (
                    <option key={n.id} value={n.id}>
                      {n.title} ({n.subject})
                    </option>
                  ))}
                </select>
              </div>

              {!selectedNoteId && (
                <div>
                  <label className="block text-xs font-semibold text-[#C5C0B3] mb-1">Or Paste Custom Text</label>
                  <textarea
                    rows={6}
                    value={rawTextContent}
                    onChange={(e) => setRawTextContent(e.target.value)}
                    placeholder="Paste article, textbook snippet, or lecture notes..."
                    className="w-full px-3 py-2.5 rounded-xl glass-input text-xs font-mono"
                  />
                </div>
              )}

              <button
                onClick={handleSummarizeNote}
                disabled={isGeneratingSummary}
                className="w-full py-3 rounded-xl bg-[#4B382A] hover:bg-[#36281E] text-[#D4A373] font-bold text-xs transition border border-[#D4A373]/30 flex items-center justify-center gap-2"
              >
                {isGeneratingSummary ? (
                  <>
                    <Brain className="w-4 h-4 animate-pulse" /> Summarizing & Creating Deck...
                  </>
                ) : (
                  <>
                    <Brain className="w-4 h-4" /> Generate Summary & Deck
                  </>
                )}
              </button>
            </div>
          </div>

          {/* AI Summary Output & Flashcards (7 cols) */}
          <div className="lg:col-span-7 glass-panel p-6 rounded-2xl border border-[#354230] space-y-6">
            <h2 className="text-lg font-bold text-[#F5F2EB] font-display">AI Output Deck</h2>

            {summaryData ? (
              <div className="space-y-6">
                <div className="p-4 rounded-xl bg-[#354230] border border-[#8A9A86]/30 text-xs text-[#F5F2EB]">
                  <h3 className="font-bold text-[#D4A373] mb-1">Executive Summary</h3>
                  <p className="leading-relaxed">{summaryData.summary}</p>
                </div>

                {/* Key Takeaways */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-[#D4A373] uppercase tracking-wider">Key Concepts</h4>
                  <div className="space-y-1.5">
                    {summaryData.keyTakeaways.map((point, i) => (
                      <div key={i} className="p-2.5 rounded-lg bg-[#273224] border border-[#354230] text-xs text-[#C5C0B3] flex items-start gap-2">
                        <span className="text-[#D4A373] font-bold">•</span>
                        <span>{point}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Interactive Flashcard */}
                {summaryData.flashcards && summaryData.flashcards.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-[#D4A373] font-semibold">
                      <span>Interactive Flashcard ({flashcardIdx + 1}/{summaryData.flashcards.length})</span>
                      <div className="flex gap-2">
                        <button
                          disabled={flashcardIdx === 0}
                          onClick={() => { setFlashcardIdx(prev => prev - 1); setIsFlipped(false); }}
                          className="px-2 py-0.5 bg-[#354230] text-[#F5F2EB] rounded disabled:opacity-40"
                        >
                          Prev
                        </button>
                        <button
                          disabled={flashcardIdx === summaryData.flashcards.length - 1}
                          onClick={() => { setFlashcardIdx(prev => prev + 1); setIsFlipped(false); }}
                          className="px-2 py-0.5 bg-[#4B382A] text-[#D4A373] font-semibold rounded disabled:opacity-40"
                        >
                          Next
                        </button>
                      </div>
                    </div>

                    <div
                      onClick={() => setIsFlipped(!isFlipped)}
                      className="cursor-pointer p-8 rounded-2xl bg-[#354230] border border-[#8A9A86]/40 text-center min-h-[140px] flex flex-col justify-center items-center shadow-lg hover:border-[#D4A373] transition"
                    >
                      <span className="text-[10px] text-[#8A9A86] uppercase font-bold mb-2">
                        {isFlipped ? 'Answer' : 'Question (Click to flip)'}
                      </span>
                      <p className="text-sm font-semibold text-[#F5F2EB]">
                        {isFlipped ? summaryData.flashcards[flashcardIdx].answer : summaryData.flashcards[flashcardIdx].question}
                      </p>
                    </div>
                  </div>
                )}

              </div>
            ) : (
              <div className="py-20 text-center text-[#8A9A86] space-y-2">
                <Brain className="w-10 h-10 text-[#354230] mx-auto" />
                <p className="text-xs">Select a note and click "Generate Summary & Deck"</p>
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}

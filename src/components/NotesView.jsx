import React, { useState } from 'react';
import { 
  BookOpen, 
  Plus, 
  Search, 
  Sparkles, 
  Trash2, 
  Edit3, 
  X, 
  Brain, 
  RotateCw
} from 'lucide-react';
import { generateNoteSummaryAndFlashcards } from '../services/aiService';
import { getAISettings } from '../services/storage';

export default function NotesView({ notes, onSaveNotes }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [activeNote, setActiveNote] = useState(notes[0] || null);

  // Note Modal state (Create / Edit)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [formTitle, setFormTitle] = useState('');
  const [formSubject, setFormSubject] = useState('Computer Science');
  const [formContent, setFormContent] = useState('');
  const [formTags, setFormTags] = useState('');

  // AI Summary Modal state
  const [isAISummaryOpen, setIsAISummaryOpen] = useState(false);
  const [aiSummaryData, setAiSummaryData] = useState(null);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  // Filter notes
  const subjects = ['All', ...new Set(notes.map(n => n.subject))];
  const filteredNotes = notes.filter(n => {
    const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          n.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSubject = selectedSubject === 'All' || n.subject === selectedSubject;
    return matchesSearch && matchesSubject;
  });

  const handleOpenCreateModal = () => {
    setEditingNote(null);
    setFormTitle('');
    setFormSubject('Computer Science');
    setFormContent('');
    setFormTags('');
    setIsEditModalOpen(true);
  };

  const handleOpenEditModal = (note) => {
    setEditingNote(note);
    setFormTitle(note.title);
    setFormSubject(note.subject);
    setFormContent(note.content);
    setFormTags(note.tags ? note.tags.join(', ') : '');
    setIsEditModalOpen(true);
  };

  const handleSaveForm = (e) => {
    e.preventDefault();
    const tagArray = formTags.split(',').map(t => t.trim()).filter(Boolean);
    
    if (editingNote) {
      const updated = notes.map(n => n.id === editingNote.id ? {
        ...n,
        title: formTitle,
        subject: formSubject,
        content: formContent,
        tags: tagArray,
        updatedAt: new Date().toISOString()
      } : n);
      onSaveNotes(updated);
      setActiveNote(updated.find(n => n.id === editingNote.id));
    } else {
      const newNote = {
        id: `note-${Date.now()}`,
        title: formTitle,
        subject: formSubject,
        content: formContent,
        tags: tagArray,
        updatedAt: new Date().toISOString(),
        color: 'kombu'
      };
      const updated = [newNote, ...notes];
      onSaveNotes(updated);
      setActiveNote(newNote);
    }
    setIsEditModalOpen(false);
  };

  const handleDeleteNote = (id) => {
    if (confirm('Are you sure you want to delete this note?')) {
      const updated = notes.filter(n => n.id !== id);
      onSaveNotes(updated);
      if (activeNote?.id === id) {
        setActiveNote(updated[0] || null);
      }
    }
  };

  const handleTriggerAISummary = async () => {
    if (!activeNote) return;
    setIsGeneratingAI(true);
    setIsAISummaryOpen(true);
    setFlashcardIndex(0);
    setIsCardFlipped(false);

    const settings = getAISettings();
    const result = await generateNoteSummaryAndFlashcards(
      activeNote.title,
      activeNote.content,
      settings.apiKey
    );

    setAiSummaryData(result);
    setIsGeneratingAI(false);
  };

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 glass-panel p-5 rounded-2xl border border-[#354230]">
        <div>
          <h1 className="text-2xl font-bold text-[#F5F2EB] font-display flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-[#8A9A86]" /> Stored Notes Library
          </h1>
          <p className="text-xs text-[#C5C0B3]">Organize notes and generate instant AI study flashcards</p>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="px-4 py-2.5 rounded-xl bg-[#4B382A] hover:bg-[#36281E] text-[#D4A373] font-semibold text-xs transition border border-[#D4A373]/30 flex items-center gap-2 shadow-sm"
        >
          <Plus className="w-4 h-4" /> New Note
        </button>
      </div>

      {/* Main Grid: Sidebar List vs Note Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Search & List (4 cols) */}
        <div className="lg:col-span-4 glass-panel p-4 rounded-2xl border border-[#354230] space-y-4">
          
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#8A9A86] absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl glass-input text-xs focus:outline-none"
            />
          </div>

          {/* Subject Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {subjects.map(subj => (
              <button
                key={subj}
                onClick={() => setSelectedSubject(subj)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  selectedSubject === subj
                    ? 'bg-[#4B382A] text-[#D4A373] border border-[#D4A373]/30'
                    : 'bg-[#273224] text-[#C5C0B3] hover:text-[#F5F2EB]'
                }`}
              >
                {subj}
              </button>
            ))}
          </div>

          {/* Note Cards List */}
          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            {filteredNotes.length === 0 ? (
              <div className="p-8 text-center text-[#8A9A86] text-xs">No notes found</div>
            ) : (
              filteredNotes.map(n => {
                const isActive = activeNote?.id === n.id;
                return (
                  <div
                    key={n.id}
                    onClick={() => setActiveNote(n)}
                    className={`p-3.5 rounded-xl border transition cursor-pointer ${
                      isActive
                        ? 'bg-[#354230] border-[#8A9A86] text-[#F5F2EB] shadow-md'
                        : 'bg-[#273224] border-[#354230] hover:border-[#8A9A86]/50 text-[#C5C0B3]'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#D4A373]">
                        {n.subject}
                      </span>
                      <span className="text-[10px] text-[#8A9A86]">
                        {new Date(n.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#F5F2EB] mt-1 line-clamp-1">{n.title}</h3>
                    <p className="text-xs text-[#C5C0B3] mt-1 line-clamp-2">{n.content.replace(/[#*]/g, '')}</p>
                    
                    {n.tags && n.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2.5">
                        {n.tags.map(t => (
                          <span key={t} className="px-1.5 py-0.5 rounded text-[10px] bg-[#1C2419] text-[#8A9A86]">
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Note Content Viewer & AI Generator Trigger (8 cols) */}
        <div className="lg:col-span-8 glass-panel p-6 rounded-2xl border border-[#354230] space-y-6">
          {activeNote ? (
            <>
              {/* Toolbar */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#354230] pb-4">
                <div>
                  <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-[#4B382A] text-[#D4A373] border border-[#D4A373]/20">
                    {activeNote.subject}
                  </span>
                  <h2 className="text-2xl font-bold text-[#F5F2EB] mt-2 font-display">{activeNote.title}</h2>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleTriggerAISummary}
                    className="px-3.5 py-2 rounded-xl bg-[#4B382A] hover:bg-[#36281E] text-[#D4A373] font-semibold text-xs transition border border-[#D4A373]/30 flex items-center gap-1.5 shadow-sm"
                  >
                    <Sparkles className="w-4 h-4 text-[#D4A373]" /> AI Summary & Flashcards
                  </button>
                  <button
                    onClick={() => handleOpenEditModal(activeNote)}
                    className="p-2 rounded-xl text-[#8A9A86] hover:text-[#F5F2EB] hover:bg-[#354230] border border-[#354230] transition"
                    title="Edit Note"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteNote(activeNote.id)}
                    className="p-2 rounded-xl text-[#8A9A86] hover:text-rose-400 hover:bg-[#354230] border border-[#354230] transition"
                    title="Delete Note"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Note Content */}
              <div className="prose prose-invert max-w-none text-sm text-[#F5F2EB] leading-relaxed space-y-3 whitespace-pre-wrap font-sans">
                {activeNote.content}
              </div>
            </>
          ) : (
            <div className="p-12 text-center text-[#8A9A86]">Select a note to view or create a new one</div>
          )}
        </div>

      </div>

      {/* CREATE / EDIT NOTE MODAL */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-2xl p-6 glass-panel rounded-2xl border border-[#354230] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#354230] pb-3 mb-4">
              <h3 className="text-lg font-bold text-[#F5F2EB] font-display">
                {editingNote ? 'Edit Note' : 'Create New Note'}
              </h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-[#8A9A86] hover:text-[#F5F2EB]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#C5C0B3] mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="e.g. Dynamic Programming Notes"
                    className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#C5C0B3] mb-1">Subject</label>
                  <input
                    type="text"
                    required
                    value={formSubject}
                    onChange={(e) => setFormSubject(e.target.value)}
                    placeholder="e.g. Computer Science"
                    className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#C5C0B3] mb-1">Content</label>
                <textarea
                  required
                  rows={8}
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  placeholder="Write your study notes here..."
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#C5C0B3] mb-1">Tags (Comma Separated)</label>
                <input
                  type="text"
                  value={formTags}
                  onChange={(e) => setFormTags(e.target.value)}
                  placeholder="algorithms, graphs, exam"
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#354230] text-[#C5C0B3] hover:bg-[#354230] text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#4B382A] hover:bg-[#36281E] text-[#D4A373] text-xs font-semibold border border-[#D4A373]/30"
                >
                  Save Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI SUMMARY & FLASHCARDS MODAL */}
      {isAISummaryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 glass-panel rounded-2xl border border-[#D4A373]/30 shadow-2xl bg-[#232B20]">
            <button
              onClick={() => setIsAISummaryOpen(false)}
              className="absolute top-4 right-4 p-2 text-[#8A9A86] hover:text-[#F5F2EB] rounded-lg hover:bg-[#354230]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-[#4B382A] border border-[#D4A373]/40 rounded-xl text-[#D4A373]">
                <Brain className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#F5F2EB] font-display">AI Study Deck & Summary</h2>
                <p className="text-xs text-[#8A9A86]">Generated for: "{activeNote?.title}"</p>
              </div>
            </div>

            {isGeneratingAI ? (
              <div className="py-16 text-center space-y-3">
                <Sparkles className="w-8 h-8 text-[#D4A373] animate-spin mx-auto" />
                <p className="text-sm font-semibold text-[#D4A373]">Analyzing notes & creating flashcards...</p>
              </div>
            ) : aiSummaryData ? (
              <div className="space-y-6">
                
                {/* Executive Summary */}
                <div className="p-4 rounded-xl bg-[#354230] border border-[#8A9A86]/30 text-xs text-[#F5F2EB] leading-relaxed">
                  <h3 className="font-bold text-[#D4A373] uppercase tracking-wider text-[11px] mb-1">
                    Executive Summary
                  </h3>
                  <p>{aiSummaryData.summary}</p>
                </div>

                {/* Key Takeaways & Terms */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-[#273224] border border-[#354230] space-y-2">
                    <h4 className="text-xs font-bold text-[#D4A373] uppercase tracking-wider">Key Concepts</h4>
                    <ul className="space-y-1.5 text-xs text-[#C5C0B3]">
                      {aiSummaryData.keyTakeaways.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-[#D4A373] font-bold">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl bg-[#273224] border border-[#354230] space-y-2">
                    <h4 className="text-xs font-bold text-[#8A9A86] uppercase tracking-wider">Key Definitions</h4>
                    <div className="space-y-2">
                      {aiSummaryData.keyTerms.map((t, idx) => (
                        <div key={idx} className="text-xs">
                          <span className="font-semibold text-[#F5F2EB]">{t.term}: </span>
                          <span className="text-[#C5C0B3]">{t.definition}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Interactive Flashcards */}
                {aiSummaryData.flashcards && aiSummaryData.flashcards.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-[#D4A373] uppercase tracking-wider flex items-center gap-1.5">
                        <RotateCw className="w-4 h-4" /> Interactive Flashcards Deck ({flashcardIndex + 1}/{aiSummaryData.flashcards.length})
                      </h4>
                      <div className="flex items-center gap-2">
                        <button
                          disabled={flashcardIndex === 0}
                          onClick={() => { setFlashcardIndex(prev => prev - 1); setIsCardFlipped(false); }}
                          className="px-2.5 py-1 text-xs rounded bg-[#354230] text-[#F5F2EB] disabled:opacity-40"
                        >
                          Prev
                        </button>
                        <button
                          disabled={flashcardIndex === aiSummaryData.flashcards.length - 1}
                          onClick={() => { setFlashcardIndex(prev => prev + 1); setIsCardFlipped(false); }}
                          className="px-2.5 py-1 text-xs rounded bg-[#4B382A] text-[#D4A373] font-semibold disabled:opacity-40"
                        >
                          Next
                        </button>
                      </div>
                    </div>

                    <div 
                      onClick={() => setIsCardFlipped(!isCardFlipped)}
                      className="cursor-pointer min-h-[160px] p-6 rounded-2xl bg-[#354230] border border-[#8A9A86]/40 flex flex-col justify-center items-center text-center shadow-lg hover:border-[#D4A373] transition"
                    >
                      <span className="text-[10px] uppercase font-bold text-[#8A9A86] mb-2">
                        {isCardFlipped ? 'Answer' : 'Question (Click to flip)'}
                      </span>
                      <p className="text-base font-semibold text-[#F5F2EB] font-display max-w-lg">
                        {isCardFlipped 
                          ? aiSummaryData.flashcards[flashcardIndex].answer 
                          : aiSummaryData.flashcards[flashcardIndex].question}
                      </p>
                    </div>
                  </div>
                )}

              </div>
            ) : null}
          </div>
        </div>
      )}

    </div>
  );
}

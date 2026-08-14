import React, { useState } from 'react';
import { 
  CheckSquare, 
  Plus, 
  Clock, 
  CheckCircle2, 
  Filter, 
  Trash2, 
  Edit3, 
  Bell, 
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { sendBrowserNotification, playChimeSound } from '../services/notifications';

export default function AssignmentsView({ assignments, onSaveAssignments }) {
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterPriority, setFilterPriority] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAsgn, setEditingAsgn] = useState(null);

  const todayStr = new Date().toISOString().split('T')[0];
  const [formTitle, setFormTitle] = useState('');
  const [formSubject, setFormSubject] = useState('Computer Science');
  const [formDueDate, setFormDueDate] = useState(todayStr);
  const [formDueTime, setFormDueTime] = useState('23:59');
  const [formPriority, setFormPriority] = useState('High');
  const [formDescription, setFormDescription] = useState('');

  const filteredAssignments = assignments.filter(a => {
    const matchesStatus = filterStatus === 'All' || a.status === filterStatus;
    const matchesPriority = filterPriority === 'All' || a.priority === filterPriority;
    return matchesStatus && matchesPriority;
  });

  const handleOpenCreateModal = () => {
    setEditingAsgn(null);
    setFormTitle('');
    setFormSubject('Computer Science');
    setFormDueDate(todayStr);
    setFormDueTime('23:59');
    setFormPriority('High');
    setFormDescription('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (asgn) => {
    setEditingAsgn(asgn);
    setFormTitle(asgn.title);
    setFormSubject(asgn.subject);
    setFormDueDate(asgn.dueDate);
    setFormDueTime(asgn.dueTime || '23:59');
    setFormPriority(asgn.priority);
    setFormDescription(asgn.description || '');
    setIsModalOpen(true);
  };

  const handleSaveForm = (e) => {
    e.preventDefault();
    if (editingAsgn) {
      const updated = assignments.map(a => a.id === editingAsgn.id ? {
        ...a,
        title: formTitle,
        subject: formSubject,
        dueDate: formDueDate,
        dueTime: formDueTime,
        priority: formPriority,
        description: formDescription
      } : a);
      onSaveAssignments(updated);
    } else {
      const newAsgn = {
        id: `asgn-${Date.now()}`,
        title: formTitle,
        subject: formSubject,
        dueDate: formDueDate,
        dueTime: formDueTime,
        priority: formPriority,
        description: formDescription,
        status: 'Pending',
        createdDate: new Date().toISOString()
      };
      onSaveAssignments([newAsgn, ...assignments]);
    }
    setIsModalOpen(false);
  };

  const handleToggleSubmitted = (id) => {
    const updated = assignments.map(a => {
      if (a.id === id) {
        const nextStatus = a.status === 'Submitted' ? 'Pending' : 'Submitted';
        if (nextStatus === 'Submitted') {
          confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
          playChimeSound();
        }
        return { ...a, status: nextStatus };
      }
      return a;
    });
    onSaveAssignments(updated);
  };

  const handleDeleteAssignment = (id) => {
    if (confirm('Delete this assignment deadline?')) {
      onSaveAssignments(assignments.filter(a => a.id !== id));
    }
  };

  const handleTestNotification = () => {
    sendBrowserNotification('🚨 TEST SUBMISSION ALERT', {
      body: 'This is a test notification for your upcoming assignment submissions!',
      requireInteraction: false
    });
    playChimeSound();
  };

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 glass-panel p-5 rounded-2xl border border-[#354230]">
        <div>
          <h1 className="text-2xl font-bold text-[#F5F2EB] font-display flex items-center gap-2">
            <CheckSquare className="w-6 h-6 text-[#D4A373]" /> Assignment Deadlines & Reminders
          </h1>
          <p className="text-xs text-[#C5C0B3]">Track due dates and receive submission day notifications</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleTestNotification}
            className="px-3 py-2 rounded-xl bg-[#354230] hover:bg-[#2A3427] text-[#D4A373] text-xs font-semibold border border-[#8A9A86]/30 transition flex items-center gap-1.5"
            title="Test Notification Sound & Alert"
          >
            <Bell className="w-4 h-4 text-[#D4A373]" /> Test Notification
          </button>
          <button
            onClick={handleOpenCreateModal}
            className="px-4 py-2.5 rounded-xl bg-[#4B382A] hover:bg-[#36281E] text-[#D4A373] font-semibold text-xs transition border border-[#D4A373]/30 flex items-center gap-2 shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add Assignment
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 glass-panel p-4 rounded-2xl border border-[#354230]">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#8A9A86]">
            <Filter className="w-4 h-4 text-[#D4A373]" /> Status:
          </div>
          <div className="flex gap-1">
            {['All', 'Pending', 'In Progress', 'Submitted'].map(st => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                  filterStatus === st
                    ? 'bg-[#4B382A] text-[#D4A373] border border-[#D4A373]/30'
                    : 'bg-[#273224] text-[#C5C0B3] hover:text-[#F5F2EB]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-[#8A9A86]">
          <span>Priority:</span>
          {['All', 'High', 'Medium', 'Low'].map(pr => (
            <button
              key={pr}
              onClick={() => setFilterPriority(pr)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                filterPriority === pr
                  ? 'bg-[#354230] text-[#D4A373] border border-[#8A9A86]/40'
                  : 'bg-[#273224] text-[#C5C0B3] hover:text-[#F5F2EB]'
              }`}
            >
              {pr}
            </button>
          ))}
        </div>
      </div>

      {/* Assignments List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAssignments.length === 0 ? (
          <div className="col-span-full glass-panel p-12 text-center text-[#8A9A86] text-xs">
            No assignments match the selected filter.
          </div>
        ) : (
          filteredAssignments.map(asgn => {
            const isDueToday = asgn.dueDate === todayStr && asgn.status !== 'Submitted';
            const isSubmitted = asgn.status === 'Submitted';

            return (
              <div
                key={asgn.id}
                className={`p-5 rounded-2xl glass-panel border transition space-y-3 relative ${
                  isDueToday
                    ? 'border-[#D4A373] bg-[#36281E] shadow-md'
                    : isSubmitted
                    ? 'border-[#273224] opacity-70 bg-[#1C2419]'
                    : 'border-[#354230] hover:border-[#8A9A86]'
                }`}
              >
                {isDueToday && (
                  <div className="absolute top-3 right-3 px-2 py-0.5 rounded text-[10px] font-bold bg-[#D4A373] text-[#1C2419]">
                    DUE TODAY
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-[#354230] text-[#D4A373]">
                    {asgn.subject}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    asgn.priority === 'High' ? 'bg-[#4B382A] text-[#D4A373]' : 'bg-[#273224] text-[#8A9A86]'
                  }`}>
                    {asgn.priority} Priority
                  </span>
                </div>

                <div>
                  <h3 className={`text-base font-bold text-[#F5F2EB] font-display ${isSubmitted ? 'line-through text-[#8A9A86]' : ''}`}>
                    {asgn.title}
                  </h3>
                  <p className="text-xs text-[#C5C0B3] mt-1 line-clamp-2">{asgn.description}</p>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-[#354230]">
                  <div className="flex items-center gap-1.5 text-[#F5F2EB] font-mono">
                    <Clock className="w-3.5 h-3.5 text-[#D4A373]" />
                    <span>{asgn.dueDate} @ {asgn.dueTime}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleSubmitted(asgn.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition flex items-center gap-1 ${
                        isSubmitted
                          ? 'bg-[#354230] text-[#8A9A86] border border-[#8A9A86]/30'
                          : 'bg-[#4B382A] hover:bg-[#36281E] text-[#D4A373] border border-[#D4A373]/30'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {isSubmitted ? 'Submitted' : 'Mark Done'}
                    </button>
                    
                    <button
                      onClick={() => handleOpenEditModal(asgn)}
                      className="p-1.5 rounded-lg text-[#8A9A86] hover:text-[#F5F2EB] hover:bg-[#354230]"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    
                    <button
                      onClick={() => handleDeleteAssignment(asgn.id)}
                      className="p-1.5 rounded-lg text-[#8A9A86] hover:text-rose-400 hover:bg-[#354230]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg p-6 glass-panel rounded-2xl border border-[#354230] shadow-2xl bg-[#232B20]">
            <div className="flex items-center justify-between border-b border-[#354230] pb-3 mb-4">
              <h3 className="text-lg font-bold text-[#F5F2EB] font-display">
                {editingAsgn ? 'Edit Assignment Deadline' : 'Add Assignment Deadline'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-[#8A9A86] hover:text-[#F5F2EB]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#C5C0B3] mb-1">Assignment Title</label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Machine Learning Submission"
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#C5C0B3] mb-1">Subject</label>
                  <input
                    type="text"
                    required
                    value={formSubject}
                    onChange={(e) => setFormSubject(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#C5C0B3] mb-1">Priority</label>
                  <select
                    value={formPriority}
                    onChange={(e) => setFormPriority(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl glass-input text-xs bg-[#1C2419]"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#C5C0B3] mb-1">Due Date</label>
                  <input
                    type="date"
                    required
                    value={formDueDate}
                    onChange={(e) => setFormDueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#C5C0B3] mb-1">Due Time</label>
                  <input
                    type="time"
                    required
                    value={formDueTime}
                    onChange={(e) => setFormDueTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#C5C0B3] mb-1">Description</label>
                <textarea
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Provide details..."
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                />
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
                  Save Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

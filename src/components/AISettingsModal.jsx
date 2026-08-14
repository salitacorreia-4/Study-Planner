import React, { useState } from 'react';
import { Key, Sparkles, X, Check, ExternalLink } from 'lucide-react';
import { getAISettings, saveAISettings } from '../services/storage';

export default function AISettingsModal({ isOpen, onClose, onSave }) {
  const settings = getAISettings();
  const [apiKey, setApiKey] = useState(settings.apiKey || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    saveAISettings({ apiKey: apiKey.trim(), model: 'gemini-1.5-flash' });
    setSavedSuccess(true);
    if (onSave) onSave();
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md p-6 glass-panel rounded-2xl border border-[#354230] shadow-2xl bg-[#232B20]">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-[#8A9A86] hover:text-[#F5F2EB] rounded-lg hover:bg-[#354230] transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-[#4B382A] border border-[#D4A373]/30 rounded-xl text-[#D4A373]">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#F5F2EB] font-display">AI Engine Settings</h2>
            <p className="text-xs text-[#8A9A86]">Power Note Summaries & Schedule Generators</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#C5C0B3] mb-1 flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-[#D4A373]" />
              Gemini API Key (Optional)
            </label>
            <input
              type="password"
              placeholder="AIzaSy..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl glass-input text-sm focus:outline-none"
            />
            <p className="text-[11px] text-[#8A9A86] mt-1.5 leading-relaxed">
              If left blank, the app will use its built-in smart AI fallback engine.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-[#1C2419] border border-[#354230] text-xs text-[#C5C0B3] flex items-center justify-between">
            <span>Get a free Gemini API Key</span>
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 font-semibold text-[#D4A373] hover:underline"
            >
              Google AI Studio <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 px-4 rounded-xl border border-[#354230] text-[#C5C0B3] hover:bg-[#354230] text-sm font-medium transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#4B382A] hover:bg-[#36281E] text-[#D4A373] text-sm font-semibold transition border border-[#D4A373]/30 flex items-center justify-center gap-2"
            >
              {savedSuccess ? (
                <>
                  <Check className="w-4 h-4 text-[#8A9A86]" /> Saved!
                </>
              ) : (
                'Save Settings'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// AI Service for Study Planner AI
// Integrates with Gemini API if key is provided, or uses built-in smart NLP heuristics

export const generateNoteSummaryAndFlashcards = async (noteTitle, noteContent, apiKey = '') => {
  // If API key is provided, try Gemini API
  if (apiKey && apiKey.trim().length > 10) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `You are an expert AI study tutor. Analyze the following study note and generate structured outputs.
Note Title: "${noteTitle}"
Content:
${noteContent}

Return a valid JSON object with EXACTLY this structure (no markdown fences around json):
{
  "summary": "Concise 3-4 sentence high-level executive summary",
  "keyTakeaways": ["Point 1", "Point 2", "Point 3", "Point 4"],
  "keyTerms": [
    { "term": "Term 1", "definition": "Definition 1" },
    { "term": "Term 2", "definition": "Definition 2" }
  ],
  "flashcards": [
    { "question": "Question 1?", "answer": "Answer 1" },
    { "question": "Question 2?", "answer": "Answer 2" },
    { "question": "Question 3?", "answer": "Answer 3" }
  ],
  "quiz": [
    { "question": "Question 1?", "options": ["A", "B", "C", "D"], "correctIndex": 0, "explanation": "Why A is correct" }
  ]
}`
            }]
          }]
        })
      });

      if (response.ok) {
        const json = await response.json();
        const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          const cleanedText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
          return JSON.parse(cleanedText);
        }
      }
    } catch (err) {
      console.warn('Gemini API request failed, falling back to smart local AI engine:', err);
    }
  }

  // Smart Heuristic Fallback Engine
  return generateLocalSmartSummary(noteTitle, noteContent);
};

const generateLocalSmartSummary = (noteTitle, noteContent) => {
  const lines = noteContent
    .split('\n')
    .map(l => l.trim())
    .filter(l => l.length > 0 && !l.startsWith('#'));

  const bulletPoints = lines
    .filter(l => l.startsWith('-') || l.startsWith('*'))
    .map(l => l.replace(/^[-*]\s*/, ''));

  const fullText = lines.join(' ');
  const sentenceMatches = fullText.match(/[^.!?]+[.!?]+/g) || [fullText];

  const executiveSummary = sentenceMatches.slice(0, 3).join(' ') || 
    `This note covers key concepts related to ${noteTitle}, highlighting essential principles, methodologies, and practical applications required for academic mastery.`;

  const keyTakeaways = bulletPoints.length >= 3 
    ? bulletPoints.slice(0, 5)
    : [
        `Core theoretical foundations of ${noteTitle}.`,
        `Step-by-step analytical methods and problem-solving techniques.`,
        `Key formulas, algorithms, and logical structures to remember.`,
        `Common pitfalls and critical edge cases for exam preparation.`
      ];

  // Extract key terms
  const termsMatches = noteContent.match(/\*\*([^*]+)\*\*:?\s*([^.\n]+)/g) || [];
  const keyTerms = termsMatches.map(m => {
    const parts = m.split(':');
    const term = parts[0].replace(/\*/g, '').trim();
    const def = parts.slice(1).join(':').replace(/\*/g, '').trim();
    return { term, definition: def || `Essential concept in ${noteTitle}` };
  });

  if (keyTerms.length < 2) {
    keyTerms.push(
      { term: noteTitle.split(' ')[0] || 'Core Subject', definition: 'The primary topic under study in this session.' },
      { term: 'Methodology', definition: 'Systematic approach used to analyze and solve problems in this domain.' }
    );
  }

  // Generate Flashcards
  const flashcards = [
    {
      question: `What is the primary objective of studying ${noteTitle}?`,
      answer: executiveSummary.slice(0, 140) + '...'
    },
    {
      question: `What are the most critical principles mentioned in ${noteTitle}?`,
      answer: keyTakeaways[0] || 'Understanding core structures and execution steps.'
    },
    {
      question: `How does ${keyTerms[0]?.term || 'this topic'} apply to problem solving?`,
      answer: keyTerms[0]?.definition || 'It provides the foundational framework for evaluation.'
    }
  ];

  // Generate Quick Quiz
  const quiz = [
    {
      question: `Which concept is central to ${noteTitle}?`,
      options: [
        keyTerms[0]?.term || 'Primary Framework',
        'Unrelated Hypothesis',
        'Legacy Protocol',
        'Random Noise Variable'
      ],
      correctIndex: 0,
      explanation: `${keyTerms[0]?.term || 'The primary framework'} is the core topic detailed in your notes.`
    },
    {
      question: `What is a recommended strategy when reviewing ${noteTitle}?`,
      options: [
        'Skip core definitions',
        'Focus on key takeaways and practice problem sets',
        'Ignore time constraints',
        'Rely solely on memory without writing notes'
      ],
      correctIndex: 1,
      explanation: 'Focusing on key takeaways and solving practice problems builds deep retention.'
    }
  ];

  return {
    summary: executiveSummary,
    keyTakeaways,
    keyTerms,
    flashcards,
    quiz
  };
};

export const generateAISchedule = async ({ subjects, examDate, availableHoursPerDay, preferences }, apiKey = '') => {
  if (apiKey && apiKey.trim().length > 10) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Generate a smart daily study schedule for a student.
Subjects: ${subjects.join(', ')}
Target Exam/Deadline Date: ${examDate}
Available Study Hours Per Day: ${availableHoursPerDay} hours
Preferences: ${preferences || 'Balanced schedule with focus on high priority topics'}

Return a JSON object with this exact structure (no markdown formatting):
{
  "planOverview": "Strategy summary in 2-3 sentences",
  "dailyTargetHours": ${availableHoursPerDay},
  "sessions": [
    {
      "timeBlock": "09:00 - 10:00",
      "subject": "${subjects[0] || 'General'}",
      "topic": "Topic focus details",
      "durationMinutes": 60,
      "priority": "High"
    }
  ]
}`
            }]
          }]
        })
      });

      if (response.ok) {
        const json = await response.json();
        const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          const cleanedText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
          return JSON.parse(cleanedText);
        }
      }
    } catch (e) {
      console.warn('Gemini API schedule call failed, using local AI schedule engine:', e);
    }
  }

  // Local AI Schedule Generator Heuristic
  const subjectList = subjects && subjects.length > 0 ? subjects : ['Computer Science', 'Mathematics', 'Physics'];
  const hours = parseFloat(availableHoursPerDay) || 4;
  
  const timeSlots = [
    { timeBlock: '09:00 - 10:00', durationMinutes: 60 },
    { timeBlock: '10:15 - 11:15', durationMinutes: 60 },
    { timeBlock: '11:30 - 12:30', durationMinutes: 60 },
    { timeBlock: '14:00 - 15:30', durationMinutes: 90 },
    { timeBlock: '16:00 - 17:30', durationMinutes: 90 },
    { timeBlock: '19:00 - 20:30', durationMinutes: 90 }
  ];

  const generatedSessions = [];
  let minutesAllocated = 0;
  const targetMinutes = hours * 60;
  
  let i = 0;
  while (minutesAllocated < targetMinutes && i < timeSlots.length) {
    const slot = timeSlots[i];
    const currentSubject = subjectList[i % subjectList.length];
    
    generatedSessions.push({
      id: `ai-gen-${Date.now()}-${i}`,
      timeBlock: slot.timeBlock,
      subject: currentSubject,
      topic: `Deep Dive & Revision: ${currentSubject} High-Yield Modules`,
      durationMinutes: slot.durationMinutes,
      priority: i === 0 || i === 3 ? 'High' : 'Medium',
      completed: false
    });

    minutesAllocated += slot.durationMinutes;
    i++;
  }

  return {
    planOverview: `AI-Optimized Study Schedule engineered for target deadline (${examDate}). Balanced across ${subjectList.length} subjects with interval breaks for peak cognitive retention.`,
    dailyTargetHours: hours,
    sessions: generatedSessions
  };
};

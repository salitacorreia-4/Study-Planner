// LocalStorage Persistent Storage Service for Study Planner AI

const NOTES_KEY = 'study_planner_notes_v1';
const ASSIGNMENTS_KEY = 'study_planner_assignments_v1';
const PLANNER_KEY = 'study_planner_schedule_v1';
const STREAK_KEY = 'study_planner_streak_v1';
const AI_SETTINGS_KEY = 'study_planner_ai_settings_v1';

// Seed Initial Data
const sampleNotes = [
  {
    id: 'note-1',
    title: 'Data Structures & Algorithms - Graph Theory',
    subject: 'Computer Science',
    content: `# Graph Algorithms Overview\n\n- **Dijkstra's Algorithm**: Single-source shortest path for non-negative edge weights. Time complexity: O((V + E) log V).\n- **BFS / DFS**: BFS uses queue for shortest path in unweighted graphs. DFS uses stack/recursion for pathfinding & topological sorting.\n- **Dynamic Programming on Graphs**: Floyd-Warshall for all-pairs shortest paths O(V^3).\n\nKey Concept: Priority Queue optimization reduces Dijkstra's edge relaxation overhead.`,
    tags: ['dsa', 'graphs', 'algorithms'],
    updatedAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    color: 'indigo'
  },
  {
    id: 'note-2',
    title: 'Linear Algebra - Vector Spaces & Eigenvalues',
    subject: 'Mathematics',
    content: `# Linear Algebra Core Concepts\n\n- **Eigenvalues (λ)**: Ax = λx. Solve det(A - λI) = 0.\n- **Matrix Rank**: Dimension of the vector space spanned by its columns.\n- **Orthogonality**: Gram-Schmidt orthogonalization process converts linearly independent vectors into orthonormal basis.\n\nPractice Problems: Review textbook Chapter 4 questions 12 to 25 before midterm.`,
    tags: ['math', 'vectors', 'eigenvalues'],
    updatedAt: new Date(Date.now() - 3600000 * 28).toISOString(),
    color: 'emerald'
  },
  {
    id: 'note-3',
    title: 'Organic Chemistry - Reaction Mechanisms',
    subject: 'Chemistry',
    content: `# SN1 vs SN2 Reactions\n\n- **SN1**: Two-step, carbocation intermediate, racemization, favored by tertiary substrates & polar protic solvents.\n- **SN2**: One-step concerted mechanism, backside attack, inversion of stereocenter, favored by primary substrates.\n- **E1 vs E2**: Elimination reactions forming Zaitsev alkene products.`,
    tags: ['chemistry', 'reactions'],
    updatedAt: new Date(Date.now() - 3600000 * 50).toISOString(),
    color: 'rose'
  }
];

// Today's date string YYYY-MM-DD
const todayStr = new Date().toISOString().split('T')[0];
const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];
const nextWeekStr = new Date(Date.now() + 86400000 * 4).toISOString().split('T')[0];

const sampleAssignments = [
  {
    id: 'asgn-1',
    title: 'Machine Learning Model Pipeline Submission',
    subject: 'Computer Science',
    dueDate: todayStr,
    dueTime: '23:59',
    priority: 'High',
    status: 'Pending', // Pending, In Progress, Submitted
    description: 'Train & evaluate Random Forest and XGBoost on dataset. Submit Jupyter Notebook and 3-page summary report.',
    createdDate: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: 'asgn-2',
    title: 'Calculus III Problem Set 6',
    subject: 'Mathematics',
    dueDate: tomorrowStr,
    dueTime: '17:00',
    priority: 'High',
    status: 'In Progress',
    description: 'Complete problems 1 to 15 on Triple Integrals and Green Theorem.',
    createdDate: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: 'asgn-3',
    title: 'Organic Chemistry Lab Synthesis Report',
    subject: 'Chemistry',
    dueDate: nextWeekStr,
    dueTime: '14:00',
    priority: 'Medium',
    status: 'Pending',
    description: 'Document yield percentages, IR spectroscopy analysis, and melting point determination.',
    createdDate: new Date().toISOString()
  }
];

const samplePlannerSessions = [
  {
    id: 'sess-1',
    subject: 'Computer Science',
    topic: 'Review ML Model Evaluation & Confusion Matrix',
    durationMinutes: 50,
    completed: true,
    timeBlock: '09:00 - 10:00',
    date: todayStr
  },
  {
    id: 'sess-2',
    subject: 'Mathematics',
    topic: 'Practice Calc III Triple Integrals & Polar Coordinates',
    durationMinutes: 60,
    completed: false,
    timeBlock: '11:00 - 12:00',
    date: todayStr
  },
  {
    id: 'sess-3',
    subject: 'Computer Science',
    topic: 'Code Random Forest Pipeline in Python',
    durationMinutes: 90,
    completed: false,
    timeBlock: '14:30 - 16:00',
    date: todayStr
  },
  {
    id: 'sess-4',
    subject: 'Chemistry',
    topic: 'Read Organic Chemistry Ch. 8 SN1/SN2 Mechanisms',
    durationMinutes: 45,
    completed: false,
    timeBlock: '17:00 - 17:45',
    date: todayStr
  }
];

// Load functions
export const getNotes = () => {
  const data = localStorage.getItem(NOTES_KEY);
  if (!data) {
    localStorage.setItem(NOTES_KEY, JSON.stringify(sampleNotes));
    return sampleNotes;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return sampleNotes;
  }
};

export const saveNotes = (notes) => {
  localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
};

export const getAssignments = () => {
  const data = localStorage.getItem(ASSIGNMENTS_KEY);
  if (!data) {
    localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify(sampleAssignments));
    return sampleAssignments;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return sampleAssignments;
  }
};

export const saveAssignments = (assignments) => {
  localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify(assignments));
};

export const getPlannerSessions = () => {
  const data = localStorage.getItem(PLANNER_KEY);
  if (!data) {
    localStorage.setItem(PLANNER_KEY, JSON.stringify(samplePlannerSessions));
    return samplePlannerSessions;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return samplePlannerSessions;
  }
};

export const savePlannerSessions = (sessions) => {
  localStorage.setItem(PLANNER_KEY, JSON.stringify(sessions));
};

export const getStreakData = () => {
  const data = localStorage.getItem(STREAK_KEY);
  if (!data) {
    const initStreak = { streak: 5, lastActiveDate: todayStr, totalMinutesStudied: 420 };
    localStorage.setItem(STREAK_KEY, JSON.stringify(initStreak));
    return initStreak;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return { streak: 5, lastActiveDate: todayStr, totalMinutesStudied: 420 };
  }
};

export const updateStreak = (addedMinutes = 0) => {
  const data = getStreakData();
  const today = new Date().toISOString().split('T')[0];
  let newStreak = data.streak;
  
  if (data.lastActiveDate !== today) {
    const lastDate = new Date(data.lastActiveDate);
    const currentDate = new Date(today);
    const diffDays = Math.round((currentDate - lastDate) / (1000 * 3600 * 24));
    
    if (diffDays === 1) {
      newStreak += 1;
    } else if (diffDays > 1) {
      newStreak = 1;
    }
  }

  const updated = {
    streak: newStreak,
    lastActiveDate: today,
    totalMinutesStudied: (data.totalMinutesStudied || 0) + addedMinutes
  };
  localStorage.setItem(STREAK_KEY, JSON.stringify(updated));
  return updated;
};

export const getAISettings = () => {
  const data = localStorage.getItem(AI_SETTINGS_KEY);
  if (!data) {
    return { apiKey: '', model: 'gemini-1.5-flash' };
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return { apiKey: '', model: 'gemini-1.5-flash' };
  }
};

export const saveAISettings = (settings) => {
  localStorage.setItem(AI_SETTINGS_KEY, JSON.stringify(settings));
};

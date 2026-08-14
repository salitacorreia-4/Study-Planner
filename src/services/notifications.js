// Notification Engine for Study Planner AI

export const requestNotificationPermission = async () => {
  if (!('Notification' in window)) {
    return { granted: false, reason: 'unsupported' };
  }
  
  if (Notification.permission === 'granted') {
    return { granted: true };
  }
  
  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return { granted: permission === 'granted' };
  }
  
  return { granted: false, reason: 'denied' };
};

export const sendBrowserNotification = (title, options = {}) => {
  if (!('Notification' in window) || Notification.permission !== 'granted') {
    return false;
  }
  
  try {
    const notification = new Notification(title, {
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      vibrate: [200, 100, 200],
      ...options
    });
    
    notification.onclick = () => {
      window.focus();
      notification.close();
    };
    return true;
  } catch (e) {
    console.error('Error triggering notification:', e);
    return false;
  }
};

export const playChimeSound = () => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.3); // A5
    
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch (e) {
    // Audio Context blocked or not allowed until interaction
  }
};

export const checkTodaySubmissionsAndNotify = (assignments) => {
  const todayStr = new Date().toISOString().split('T')[0];
  
  const dueToday = assignments.filter(
    (asgn) => asgn.dueDate === todayStr && asgn.status !== 'Submitted'
  );
  
  if (dueToday.length > 0) {
    const title = `🚨 SUBMISSION ALERT: ${dueToday.length} Assignment${dueToday.length > 1 ? 's' : ''} Due Today!`;
    const body = dueToday.map(a => `• ${a.title} (${a.subject}) due at ${a.dueTime}`).join('\n');
    
    sendBrowserNotification(title, {
      body,
      tag: 'submission-today-alert',
      requireInteraction: true
    });
    
    playChimeSound();
  }
  
  return dueToday;
};

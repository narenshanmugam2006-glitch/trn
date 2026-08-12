/**
 * WebSocket Real-Time Collaboration Simulator
 * Emulates live team task updates, status changes, and activity logs.
 */

class WebSocketSimulator {
  constructor() {
    this.isConnected = true;
    this.listeners = [];
    this.activityLog = [
      { id: 'act_1', icon: 'fa-user-check', text: '<span>System</span> seeded demo environment', time: 'Just now' },
      { id: 'act_2', icon: 'fa-shield-alt', text: '<span>Email Validator Engine</span> activated RFC & OTP mode', time: '1 min ago' },
      { id: 'act_3', icon: 'fa-tasks', text: '<span>Alex Morgan</span> created 5 standard sprint items', time: '3 mins ago' }
    ];

    this.timer = null;
    this.startLiveFeed();
  }

  toggleConnection() {
    this.isConnected = !this.isConnected;
    if (this.isConnected) {
      this.startLiveFeed();
      this.broadcastEvent('system', 'Live WebSocket Connection Restored');
    } else {
      if (this.timer) clearInterval(this.timer);
      this.broadcastEvent('system', 'Live WebSocket Connection Paused');
    }
    return this.isConnected;
  }

  subscribe(callback) {
    this.listeners.push(callback);
    callback(this.activityLog);
  }

  notify() {
    this.listeners.forEach(cb => cb(this.activityLog));
  }

  broadcastEvent(action, title, extra = '') {
    if (!this.isConnected) return;

    let icon = 'fa-info-circle';
    let text = '';

    switch (action) {
      case 'created':
        icon = 'fa-plus-circle';
        text = `New task <span>"${title}"</span> created`;
        break;
      case 'moved':
        icon = 'fa-arrows-alt';
        text = `Task <span>"${title}"</span> status changed to <span>${extra}</span>`;
        break;
      case 'deleted':
        icon = 'fa-trash-alt';
        text = `Task <span>"${title}"</span> was deleted`;
        break;
      case 'system':
        icon = 'fa-broadcast-tower';
        text = `<span>System:</span> ${title}`;
        break;
      default:
        text = `<span>Update:</span> ${title}`;
    }

    const newLog = {
      id: 'act_' + Date.now(),
      icon,
      text,
      time: 'Just now'
    };

    this.activityLog.unshift(newLog);
    if (this.activityLog.length > 20) this.activityLog.pop();

    this.notify();
  }

  startLiveFeed() {
    if (this.timer) clearInterval(this.timer);

    const simulatedEvents = [
      { name: 'Sarah Chen', action: 'moved task "UI Wireframes" to In Progress' },
      { name: 'David Miller', action: 'completed subtask "Touch swipe gestures"' },
      { name: 'Elena Rostova', action: 'validated email domain @taskmanager.io' },
      { name: 'Automated Bot', action: 'checked overdue deadlines' }
    ];

    this.timer = setInterval(() => {
      if (!this.isConnected) return;

      const evt = simulatedEvents[Math.floor(Math.random() * simulatedEvents.length)];
      const newLog = {
        id: 'act_' + Date.now(),
        icon: 'fa-bolt',
        text: `<span>${evt.name}</span> ${evt.action}`,
        time: 'Just now'
      };

      this.activityLog.unshift(newLog);
      if (this.activityLog.length > 20) this.activityLog.pop();
      this.notify();
    }, 25000); // Trigger periodic update every 25 seconds
  }
}

window.websocketSim = new WebSocketSimulator();

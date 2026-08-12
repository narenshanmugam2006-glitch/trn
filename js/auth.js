/**
 * Authentication & Authorization Manager
 * Handles Standalone Page Navigation, Login, Registration with Email Verification, and Protected Routes.
 */

class AuthManager {
  constructor() {
    this.currentUser = this.loadSession();
    this.listeners = [];
  }

  /**
   * Load user from localStorage
   */
  loadSession() {
    try {
      const saved = localStorage.getItem('taskmanager_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      console.error('Failed to load user session', e);
      return null;
    }
  }

  /**
   * Save user session to localStorage
   */
  saveSession(user) {
    this.currentUser = user;
    if (user) {
      localStorage.setItem('taskmanager_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('taskmanager_user');
    }
    this.notifyListeners();
  }

  /**
   * Route Guard: Require authentication on protected pages
   */
  requireAuth() {
    if (!this.currentUser) {
      window.location.href = 'login.html';
      return false;
    }
    return true;
  }

  /**
   * Route Guard: Redirect logged-in users away from auth pages
   */
  redirectIfAuthenticated() {
    if (this.currentUser) {
      window.location.href = 'index.html';
      return true;
    }
    return false;
  }

  /**
   * Subscribe to Auth changes
   */
  onAuthStateChanged(callback) {
    this.listeners.push(callback);
    callback(this.currentUser);
  }

  notifyListeners() {
    this.listeners.forEach(cb => cb(this.currentUser));
  }

  /**
   * Sign in user with email & password
   */
  login(email, password) {
    const valResult = window.emailValidator.validate(email);
    if (!valResult.isValid) {
      return { success: false, message: valResult.error };
    }

    if (!password || password.length < 4) {
      return { success: false, message: 'Password must be at least 4 characters long' };
    }

    const user = {
      id: 'usr_' + Date.now(),
      name: email.split('@')[0].replace('.', ' '),
      email: email.toLowerCase(),
      avatarInitials: email.substring(0, 2).toUpperCase(),
      role: 'Member',
      createdAt: new Date().toISOString()
    };

    this.saveSession(user);
    return { success: true, user };
  }

  /**
   * Fast Demo Login for instant review
   */
  loginAsDemo() {
    const demoUser = {
      id: 'usr_demo_101',
      name: 'Alex Morgan',
      email: 'alex.morgan@taskmanager.io',
      avatarInitials: 'AM',
      role: 'Lead Architect',
      createdAt: new Date().toISOString()
    };
    this.saveSession(demoUser);
    return { success: true, user: demoUser };
  }

  /**
   * Register new user after email validation & OTP step
   */
  register(name, email, password) {
    const valResult = window.emailValidator.validate(email);
    if (!valResult.isValid) {
      return { success: false, message: valResult.error };
    }

    if (!name || name.trim().length < 2) {
      return { success: false, message: 'Full name is required (min 2 characters)' };
    }

    if (!password || password.length < 6) {
      return { success: false, message: 'Password must be at least 6 characters' };
    }

    const newUser = {
      id: 'usr_' + Math.random().toString(36).substr(2, 9),
      name: name.trim(),
      email: email.toLowerCase(),
      avatarInitials: name.trim().split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase(),
      role: 'Member',
      createdAt: new Date().toISOString()
    };

    this.saveSession(newUser);
    return { success: true, user: newUser };
  }

  /**
   * Log out current user and redirect to login page
   */
  logout() {
    this.saveSession(null);
    window.location.href = 'login.html';
  }
}

window.authManager = new AuthManager();

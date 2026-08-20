/* ==========================================================================
   NexMart E-Commerce Web Application — Auth & Role-Based Access Engine
   Handles User & Admin Login, Session Storage, Passphrase Validation & Guards
   ========================================================================== */

class AuthManager {
  constructor() {
    this.userKey = 'nexmart_user';
    this.usersKey = 'nexmart_registered_users';
    this.initDefaultAccounts();
  }

  initDefaultAccounts() {
    if (!localStorage.getItem(this.usersKey)) {
      const defaultUsers = [
        {
          id: 'usr-admin',
          name: 'System Admin',
          email: 'admin@nexmart.com',
          password: 'admin123',
          role: 'admin',
          avatarInitials: 'SA'
        },
        {
          id: 'usr-demo',
          name: 'Alex Johnson',
          email: 'demo@nexmart.com',
          password: 'user123',
          role: 'user',
          avatarInitials: 'AJ'
        }
      ];
      localStorage.setItem(this.usersKey, JSON.stringify(defaultUsers));
    }
  }

  getRegisteredUsers() {
    try {
      return JSON.parse(localStorage.getItem(this.usersKey)) || [];
    } catch (e) {
      return [];
    }
  }

  getCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem(this.userKey));
    } catch (e) {
      return null;
    }
  }

  isAuthenticated() {
    return this.getCurrentUser() !== null;
  }

  isAdmin() {
    const u = this.getCurrentUser();
    return u && u.role === 'admin';
  }

  login(email, password) {
    const users = this.getRegisteredUsers();
    const cleanEmail = email.trim().toLowerCase();
    
    const user = users.find(u => u.email.toLowerCase() === cleanEmail && u.password === password);
    
    if (user) {
      const sessionUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatarInitials: user.avatarInitials || user.name.slice(0, 2).toUpperCase()
      };
      localStorage.setItem(this.userKey, JSON.stringify(sessionUser));
      return { success: true, user: sessionUser };
    }
    
    return { success: false, message: 'Invalid email or password.' };
  }

  register({ name, email, password, role = 'user', adminKey = '' }) {
    const users = this.getRegisteredUsers();
    const cleanEmail = email.trim().toLowerCase();

    if (users.some(u => u.email.toLowerCase() === cleanEmail)) {
      return { success: false, message: 'An account with this email already exists.' };
    }

    let finalRole = 'user';
    if (role === 'admin') {
      if (adminKey !== 'admin2024') {
        return { success: false, message: 'Invalid Admin Security Key.' };
      }
      finalRole = 'admin';
    }

    const newUser = {
      id: 'usr-' + Date.now(),
      name: name.trim(),
      email: cleanEmail,
      password: password,
      role: finalRole,
      avatarInitials: name.trim().slice(0, 2).toUpperCase()
    };

    users.push(newUser);
    localStorage.setItem(this.usersKey, JSON.stringify(users));

    // Auto login
    const sessionUser = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      avatarInitials: newUser.avatarInitials
    };
    localStorage.setItem(this.userKey, JSON.stringify(sessionUser));

    return { success: true, user: sessionUser };
  }

  logout() {
    localStorage.removeItem(this.userKey);
    window.location.href = 'login.html';
  }

  requireAuth() {
    if (!this.isAuthenticated()) {
      window.location.href = 'login.html';
    }
  }

  requireAdmin() {
    this.requireAuth();
    if (!this.isAdmin()) {
      alert('Access Denied: Admin privileges required.');
      window.location.href = 'index.html';
    }
  }
}

window.authManager = new AuthManager();

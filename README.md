# TaskFlow Pro — Task Manager Web App

A modern, responsive task management application built with HTML, CSS, and JavaScript.  
Features glassmorphic UI, email validation, Kanban board, drag-and-drop, and real-time activity feed.

## 🚀 Features
- **Kanban Board** with drag-and-drop task cards
- **Email Authentication** with RFC 5322 validation
- **Separate Login & Register** pages
- **Analytics Dashboard** with sprint progress
- **Real-Time Activity Feed** simulation
- **Dark / Light Theme** toggle
- **Fully Responsive** — desktop and mobile optimized

## 🛠 Tech Stack
- HTML5, CSS3 (Glassmorphism + CSS Variables)
- Vanilla JavaScript (ES6+)
- LocalStorage for data persistence
- Google Fonts (Outfit, Plus Jakarta Sans)
- Font Awesome 6 Icons

## 🌐 Deployment on Render

This app is configured as a **Static Site** on [Render](https://render.com).

### Steps:
1. Push this repo to GitHub
2. Go to [render.com](https://render.com) → **New** → **Static Site**
3. Connect your GitHub repository
4. Configure:
   - **Build Command**: *(leave empty)*
   - **Publish Directory**: `.`
5. Click **Deploy** — your site will be live in ~1 minute!

> The `render.yaml` blueprint handles all routing and cache headers automatically.

## 📁 Project Structure
```
taskmanger/
├── index.html          # Main dashboard (protected, requires login)
├── login.html          # Login page
├── register.html       # Registration page
├── render.yaml         # Render deployment config
├── css/
│   └── styles.css      # Full glassmorphic stylesheet
└── js/
    ├── app.js          # Main app orchestrator
    ├── auth.js         # Auth manager & route guards
    ├── tasks.js        # Task CRUD engine
    ├── email-validator.js  # RFC 5322 email validator
    └── websocket-sim.js    # Live activity feed simulator
```

## 🔐 Auth Flow
1. New users → **Register** with a valid email address
2. Returning users → **Login** with registered credentials
3. Dashboard is protected — unauthenticated users are redirected to Login

## 📦 Local Development
Simply open `index.html` in a browser, or serve with Python:
```bash
python -m http.server 8000
```
Then visit: http://localhost:8000/login.html

# Campus Notification System

This project is a priority-based campus notification microservice. It fetches notifications from a central evaluation service and processes them into a "Priority Inbox" based on category weight and recency.

## 🚀 How to Run (Local Machine)

### 1️⃣ Install Dependencies
**CRITICAL:** You must do this first! If you don't do this, you will get "Cannot find module" errors.
```bash
npm install
```

### 2️⃣ Start the Application
**Run this command ONLY.** It starts both your backend server and frontend dashboard together.
```bash
npm run dev
```
- Open **http://localhost:3000** in your web browser.

## ⚠️ Common Errors & Fixes (Windows)

| Error | Cause | Fix |
|-------|-------|-----|
| **MODULE_NOT_FOUND (tsx)** | You forgot to run `npm install` or it was interrupted. | Run `npm install` again and wait for it to finish. |
| **Unknown file extension ".tsx"** | You tried to run a file with `node` directly (e.g., `node src/App.tsx`). | **STOP.** Use `npm run dev` instead. |
| **Path/Folder Errors** | Windows folders with brackets like `(2)` or spaces can break Node tools. | **Move the project** to a simple folder like `C:\projects\campus-app`. |
| **401 Unauthorized** | The evaluation API requires a secret key. | **DON'T WORRY.** The system automatically switches to **High-Quality Mock Data** so your dashboard works perfectly. |

## 📊 Evaluation Logic
- **Priority Rules:** Placement (3) > Result (2) > Event (1).
- **Tie-breaker:** Most recent timestamp always appears first.
- **Microservices:** Express backend handles data aggregation and sorting; React frontend provides a premium MUI dashboard.


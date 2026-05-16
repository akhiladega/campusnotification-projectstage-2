import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;

const MOCK_NOTIFICATIONS = [
  { "ID": "1", "Type": "Result", "Message": "Mid-sem Results Declared", "Timestamp": "2026-04-22 17:51:30" },
  { "ID": "2", "Type": "Placement", "Message": "Google Hiring for SDE-1", "Timestamp": "2026-04-22 17:51:18" },
  { "ID": "3", "Type": "Event", "Message": "Farewell Party 2026", "Timestamp": "2026-04-22 17:51:06" },
  { "ID": "4", "Type": "Result", "Message": "Internal Assessment Released", "Timestamp": "2026-04-22 17:50:54" },
  { "ID": "5", "Type": "Placement", "Message": "Microsoft Campus Drive", "Timestamp": "2026-04-22 17:50:42" },
  { "ID": "6", "Type": "Result", "Message": "External Exam Schedule", "Timestamp": "2026-04-22 17:50:30" },
  { "ID": "7", "Type": "Event", "Message": "Tech Fest 2026 Registration", "Timestamp": "2026-04-22 17:50:18" },
  { "ID": "8", "Type": "Placement", "Message": "Amazon SDE Intern Roles", "Timestamp": "2026-04-22 17:50:06" },
  { "ID": "9", "Type": "Result", "Message": "Lab Exam Results", "Timestamp": "2026-04-22 17:49:54" },
  { "ID": "10", "Type": "Placement", "Message": "AMD hiring Software Engineer", "Timestamp": "2026-04-22 17:49:42" },
  { "ID": "11", "Type": "Event", "Message": "Cultural Night", "Timestamp": "2026-04-22 17:48:30" },
  { "ID": "12", "Type": "Placement", "Message": "NVIDIA Graphics Engineer Role", "Timestamp": "2026-04-22 17:48:15" },
  { "ID": "13", "Type": "Result", "Message": "Project Review 1 Scores", "Timestamp": "2026-04-22 17:47:00" },
  { "ID": "14", "Type": "Event", "Message": "Hackathon 2026", "Timestamp": "2026-04-22 17:46:00" },
  { "ID": "15", "Type": "Placement", "Message": "Zomato Data Scientist Hiring", "Timestamp": "2026-04-22 17:45:00" }
];

// Ranking logic: Placement (3) > Result (2) > Event (1)
function getPriorityScore(type: string): number {
  const weights: Record<string, number> = {
    "Placement": 3,
    "Result": 2,
    "Event": 1
  };
  return weights[type] || 0;
}

const parseDate = (s: string) => {
  // Support YYYY-MM-DD HH:MM:SS by converting to ISO YYYY-MM-DDTHH:MM:SS
  return new Date(s.replace(' ', 'T')).getTime();
};

/**
 * Logic for All Feed: Sort primarily by most recent timestamp.
 */
function processAllFeed(notifications: any[]) {
  return [...notifications].sort((a, b) => {
    return parseDate(b.Timestamp) - parseDate(a.Timestamp);
  });
}

/**
 * Maintains the top N notifications efficiently for Priority Inbox.
 * Rules: Category weight (P>R>E) then Recency.
 */
function processTopNotifications(notifications: any[], n: number = 10) {
  return [...notifications].sort((a, b) => {
    const scoreA = getPriorityScore(a.Type);
    const scoreB = getPriorityScore(b.Type);

    // Primary Sort: Weight
    if (scoreA !== scoreB) return scoreB - scoreA;
    
    // Secondary Sort: Recency (Newer first)
    return parseDate(b.Timestamp) - parseDate(a.Timestamp);
  }).slice(0, n);
}

app.get("/api/notifications", async (req, res) => {
  const { limit = "10", page = "1", notification_type } = req.query;
  
  const searchParams = new URLSearchParams();
  if (limit) searchParams.append("limit", limit as string);
  if (page) searchParams.append("page", page as string);
  if (notification_type) searchParams.append("notification_type", notification_type as string);

  const API_URL = `http://4.224.186.213/evaluation-service/notifications?${searchParams.toString()}`;
  let notifications = [];
  let isFallback = false;
  let dataSource = "Live API";

  try {
    const headers: Record<string, string> = {
      "Accept": "application/json",
      "User-Agent": "Campus-Notification-System/1.0"
    };

    // If the user provided a token in the environment, use it.
    const token = process.env.VITE_NOTIFICATION_API_TOKEN || process.env.NOTIFICATIONS_API_TOKEN;
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const abortController = new AbortController();
    const timeoutId = setTimeout(() => abortController.abort(), 5000);

    const response = await fetch(API_URL, { 
      headers,
      signal: abortController.signal
    });
    
    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API returned ${response.status}: ${errorText || "Unauthorized"}`);
    }

    const data = await response.json() as any;
    notifications = data.notifications || [];
  } catch (error: any) {
    console.warn(`[API Info] Fetched failed (${error.message}). Switching to fail-safe mock data.`);
    notifications = MOCK_NOTIFICATIONS;

    // Simple mock filtering to simulate API behavior
    if (notification_type) {
      notifications = notifications.filter((n: any) => n.Type === notification_type);
    }
    
    isFallback = true;
    dataSource = "Mock Storage";
  }

  // Priority logic for the priority view
  const allFeed = processAllFeed(notifications);
  const priorityNotifications = processTopNotifications(notifications, 10);
  
  res.json({ 
    notifications: allFeed, 
    priority: priorityNotifications,
    source: dataSource,
    isFallback
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

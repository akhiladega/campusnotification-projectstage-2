import { useState, useEffect, useMemo } from "react";
import { 
  Container, 
  Box, 
  Typography, 
  Tabs, 
  Tab, 
  Card, 
  CardContent, 
  IconButton, 
  Badge, 
  Stack, 
  Chip, 
  Divider, 
  Button, 
  MenuItem, 
  Select, 
  FormControl, 
  InputLabel, 
  Pagination, 
  Skeleton, 
  Alert,
  Tooltip,
  Paper,
  useTheme,
  useMediaQuery,
  ThemeProvider,
  createTheme,
  CssBaseline
} from "@mui/material";
import { 
  Bell, 
  Briefcase, 
  GraduationCap, 
  Calendar, 
  Clock, 
  RefreshCcw, 
  CheckCircle2, 
  Mail, 
  MailOpen,
  Filter,
  ArrowRight,
  ShieldCheck
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Types
interface Notification {
  ID: string;
  Type: "Placement" | "Result" | "Event";
  Message: string;
  Timestamp: string;
}

interface ApiResponse {
  notifications: Notification[];
  priority: Notification[];
  source: string;
  isFallback: boolean;
}

// Config
const TYPE_COLORS: Record<string, "primary" | "secondary" | "success" | "warning" | "error" | "info"> = {
  Placement: "info",
  Result: "secondary",
  Event: "success"
};

const TYPE_ICONS: Record<string, React.ReactNode> = {
  Placement: <Briefcase size={20} />,
  Result: <GraduationCap size={20} />,
  Event: <Calendar size={20} />
};

// Theme Setup
const theme = createTheme({
  palette: {
    primary: {
      main: "#4f46e5", // indigo-600
    },
    secondary: {
      main: "#9333ea", // purple-600
    },
    background: {
      default: "#f8fafc", // slate-50
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 800 },
    h2: { fontWeight: 700 },
    subtitle1: { fontWeight: 500 },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          textTransform: "none",
          fontWeight: 600,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
        },
      },
    },
  },
});

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <NotificationPlatform />
    </ThemeProvider>
  );
}

function NotificationPlatform() {
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down("sm"));

  // State
  const [activeTab, setActiveTab] = useState(0);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [priorityData, setPriorityData] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState("");
  
  // Filtering & Pagination
  const [typeFilter, setTypeFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  
  // Read Status Persistence
  const [readIds, setReadIds] = useState<Set<string>>(() => {
    const saved = localStorage.getItem("campus_notifications_read");
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });

  useEffect(() => {
    localStorage.setItem("campus_notifications_read", JSON.stringify(Array.from(readIds)));
  }, [readIds]);

  const toggleRead = (id: string) => {
    setReadIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      return newSet;
    });
  };

  const markAllRead = () => {
    const allIds = notifications.map(n => n.ID);
    setReadIds(prev => new Set([...Array.from(prev), ...allIds]));
  };

  // API Call
  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        limit: limit.toString(),
        page: page.toString(),
      });
      if (typeFilter !== "All") params.append("notification_type", typeFilter);

      const res = await fetch(`/api/notifications?${params.toString()}`);
      if (!res.ok) throw new Error("Connection failed");
      const data: ApiResponse = await res.json();
      
      setNotifications(data.notifications);
      setPriorityData(data.priority);
      setSource(data.source);
      setError(null);
    } catch (err) {
      setError("Unable to connect to the notification service. Please verify your API token.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [typeFilter, page, limit]);

  const displayData = activeTab === 0 ? notifications : priorityData;

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      {/* Header Section */}
      <Box sx={{ mb: 4, textAlign: "center" }}>
        <Stack direction="row" spacing={2} sx={{ mb: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Box sx={{ bgcolor: "primary.main", color: "white", p: 1.5, borderRadius: 3, display: "flex" }}>
            <Bell size={28} />
          </Box>
          <Typography variant="h4" component="h1" gutterBottom sx={{ m: 0 }}>
            Campus Platform
          </Typography>
        </Stack>
        <Typography variant="body1" color="text.secondary">
          Stage 2: Real-time Priority Notification System
        </Typography>
      </Box>

      {/* Control Bar */}
      <Paper sx={{ p: 2, mb: 3, borderRadius: 4 }}>
        <Stack 
          direction={{ xs: "column", sm: "row" }} 
          spacing={2} 
          sx={{ alignItems: 'center', justifyContent: 'space-between' }}
        >
          <Tabs 
            value={activeTab} 
            onChange={(_, v) => setActiveTab(v)}
            sx={{ borderBottom: 1, borderColor: "divider" }}
          >
            <Tab icon={<Mail size={18} />} iconPosition="start" label="All Feed" />
            <Tab icon={<ShieldCheck size={18} />} iconPosition="start" label="Priority Inbox (Top 10)" />
          </Tabs>

          <Stack direction="row" spacing={1} sx={{ width: { xs: "100%", sm: "auto" } }}>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Type</InputLabel>
              <Select
                value={typeFilter}
                label="Type"
                onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
              >
                <MenuItem value="All">All Types</MenuItem>
                <MenuItem value="Placement">Placement</MenuItem>
                <MenuItem value="Result">Result</MenuItem>
                <MenuItem value="Event">Event</MenuItem>
              </Select>
            </FormControl>
            <Button 
              variant="outlined" 
              onClick={fetchNotifications} 
              disabled={loading}
              startIcon={<RefreshCcw size={18} className={loading ? "animate-spin" : ""} />}
            >
              Sync
            </Button>
          </Stack>
        </Stack>
      </Paper>

      {/* Info chips */}
      <Stack direction="row" spacing={1} sx={{ mb: 2, justifyContent: 'flex-end' }}>
        <Chip 
          label={`Source: ${source || "Checking..."}`} 
          size="small" 
          variant="outlined" 
          color={source === "Mock Storage" ? "warning" : "primary"}
        />
        <Button size="small" variant="text" onClick={markAllRead}>
          Mark all read
        </Button>
      </Stack>

      {/* Content Area */}
      {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 3 }}>{error}</Alert>}

      <Stack spacing={2}>
        <AnimatePresence mode="popLayout">
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <Card key={i}>
                <CardContent sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                  <Skeleton variant="circular" width={40} height={40} />
                  <Box sx={{ width: "100%" }}>
                    <Skeleton width="60%" />
                    <Skeleton width="40%" />
                  </Box>
                </CardContent>
              </Card>
            ))
          ) : displayData.length > 0 ? (
            displayData.map((notif, index) => (
              <motion.div
                key={notif.ID}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card 
                  sx={{ 
                    position: "relative",
                    overflow: "visible",
                    borderLeft: readIds.has(notif.ID) ? "none" : `6px solid ${muiTheme.palette.primary.main}`,
                    transition: "all 0.3s ease",
                    "&:hover": { transform: "translateY(-2px)", boxShadow: 4 }
                  }}
                >
                  <CardContent sx={{ p: "16px !important" }}>
                    <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                      <Box sx={{ 
                        display: "flex", 
                        p: 1.5, 
                        borderRadius: 3, 
                        bgcolor: `${TYPE_COLORS[notif.Type]}.light`,
                        color: `${TYPE_COLORS[notif.Type]}.main`
                      }}>
                        {TYPE_ICONS[notif.Type]}
                      </Box>

                      <Box sx={{ flexGrow: 1 }}>
                        <Stack direction="row" sx={{ mb: 0.5, justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="overline" sx={{ fontWeight: 800, color: `${TYPE_COLORS[notif.Type]}.main` }}>
                            {notif.Type}
                          </Typography>
                          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                            <Clock size={12} color={muiTheme.palette.text.disabled} />
                            <Typography variant="caption" color="text.disabled">
                              {notif.Timestamp}
                            </Typography>
                          </Stack>
                        </Stack>
                        <Typography variant="subtitle1" component="div" sx={{ 
                          color: readIds.has(notif.ID) ? "text.secondary" : "text.primary",
                          fontWeight: readIds.has(notif.ID) ? 400 : 600
                        }}>
                          {notif.Message}
                        </Typography>
                      </Box>

                      <Tooltip title={readIds.has(notif.ID) ? "Mark as unread" : "Mark as read"}>
                        <IconButton onClick={() => toggleRead(notif.ID)} color={readIds.has(notif.ID) ? "default" : "primary"}>
                          {readIds.has(notif.ID) ? <MailOpen size={20} /> : <Mail size={20} />}
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          ) : (
            <Paper sx={{ p: 10, textAlign: "center", borderRadius: 6, border: "2px dashed", borderColor: "divider" }}>
              <Typography variant="h6" color="text.secondary">No notifications found</Typography>
              <Typography variant="body2" color="text.disabled">Adjust your filters or sync again</Typography>
            </Paper>
          )}
        </AnimatePresence>
      </Stack>

      {/* Pagination Footer */}
      {activeTab === 0 && !loading && displayData.length > 0 && (
        <Box sx={{ mt: 4, display: "flex", justifyContent: "center" }}>
          <Pagination 
            count={5} // Mock count
            page={page} 
            onChange={(_, p) => setPage(p)} 
            color="primary" 
            shape="rounded"
          />
        </Box>
      )}

      <Box sx={{ mt: 6, mb: 4, textAlign: "center" }}>
        <Typography variant="caption" color="text.disabled">
          © 2026 Campus Evaluation Framework • Stage 2 Production Ready
        </Typography>
      </Box>
    </Container>
  );
}


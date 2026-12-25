import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import AppLayout from "./layouts/AppLayout";

import Dashboard from "./pages/Dashboard/Dashboard";
import Projects from "./pages/Projects/Projects";
import Tasks from "./pages/Tasks/Tasks";
import Calendar from "./pages/Calendar/Calendar";
import Team from "./pages/Team/Team";
import Reports from "./pages/Reports/Reports";
import Settings from "./pages/Settings/Settings";
import TimeTracking from "./pages/TimeTracking/TimeTracking";
import Goals from "./pages/Goals/Goals";
import Documents from "./pages/Documents/Documents";
import HelpSupport from "./pages/HelpSupport/HelpSupport";

function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="bottom-right"
        reverseOrder={false}
        gutter={10}
        toastOptions={{
          duration: 3500,

          style: {
            background: "#191A30",
            color: "#F4F4FB",
            border: "1px solid #30314D",
            borderRadius: "12px",
            padding: "14px 18px",
            fontSize: "13px",
            fontWeight: "500",
            boxShadow: "0 10px 35px rgba(0, 0, 0, 0.25)",
          },

          success: {
            iconTheme: {
              primary: "#22C55E",
              secondary: "#FFFFFF",
            },
          },

          error: {
            iconTheme: {
              primary: "#EF4444",
              secondary: "#FFFFFF",
            },
          },
        }}
      />

      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/time-tracking" element={<TimeTracking />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/documents" element={<Documents />} />
          <Route path="/team" element={<Team />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/help-support" element={<HelpSupport />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

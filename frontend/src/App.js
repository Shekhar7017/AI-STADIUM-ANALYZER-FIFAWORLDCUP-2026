import React from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { AccessibilityProvider } from "@/context/AccessibilityContext";
import { Toaster } from "@/components/ui/sonner";

import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Dashboard from "@/pages/Dashboard";
import Navigator from "@/pages/Navigator";
import Crowd from "@/pages/Crowd";
import Transport from "@/pages/Transport";
import Sustainability from "@/pages/Sustainability";
import Operations from "@/pages/Operations";
import AccessibilityPage from "@/pages/AccessibilityPage";
import AssistantPage from "@/pages/AssistantPage";
import MatchRecap from "@/pages/MatchRecap";

function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#05050A] text-zinc-400 text-sm">
        Loading StadiumAI…
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <AccessibilityProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/app" element={<RequireAuth><DashboardLayout /></RequireAuth>}>
              <Route index element={<Dashboard />} />
              <Route path="navigator" element={<Navigator />} />
              <Route path="crowd" element={<Crowd />} />
              <Route path="transport" element={<Transport />} />
              <Route path="sustainability" element={<Sustainability />} />
              <Route path="operations" element={<Operations />} />
              <Route path="accessibility" element={<AccessibilityPage />} />
              <Route path="assistant" element={<AssistantPage />} />
              <Route path="recap" element={<MatchRecap />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
        <Toaster theme="dark" richColors position="top-right" />
      </AccessibilityProvider>
    </AuthProvider>
  );
}

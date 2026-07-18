import React, { lazy, Suspense} from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { AccessibilityProvider } from "@/context/AccessibilityContext";
import { Toaster } from "@/components/ui/sonner";

import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import DashboardLayout from "@/components/layout/DashboardLayout";
const Dashboard = lazy(() => import("@/pages/Dashboard"));
const Navigator = lazy(() => import("@/pages/Navigator"));
const Crowd = lazy(() => import("@/pages/Crowd"));
const Transport = lazy(() => import("@/pages/Transport"));
const Sustainability = lazy(() => import("@/pages/Sustainability"));
const Operations = lazy(() => import("@/pages/Operations"));
const AccessibilityPage = lazy(() => import("@/pages/AccessibilityPage"));
const AssistantPage = lazy(() => import("@/pages/AssistantPage"));
const MatchRecap = lazy(() => import("@/pages/MatchRecap"));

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
          <Suspense fallback={ <div className="min-h-screen flex items-center justify-center bg-[#05050A] text-zinc-400 text-sm">Loading Stadium AI...</div>} >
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
          </Suspense>
        </BrowserRouter>
        <Toaster theme="dark" richColors position="top-right" />
      </AccessibilityProvider>
    </AuthProvider>
  );
}

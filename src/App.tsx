import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster as Sonner } from "@/components/ui/sonner";

import { AuthProvider } from "./services/AuthContext";

import Index from "./pages/Index";
import Login from "./components/Login";
import Register from "./components/Register";
import StudentDashboard from "./pages/StudentDashboard";
import HODDashboard from "./pages/HODDashboard";
import NotFound from "./pages/NotFound";

// ✅ Initialize React Query Client
const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <BrowserRouter>
          {/* ✅ Optional: Toast notifications */}
          <Sonner />

          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} /> {/* 🔁 use lowercase route */}
            <Route path="/student" element={<StudentDashboard />} />
            <Route path="/hod" element={<HODDashboard />} />
            <Route path="*" element={<NotFound />} /> {/* ✅ Keep this last */}
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

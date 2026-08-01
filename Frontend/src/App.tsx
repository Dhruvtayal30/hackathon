import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import RegisterPage from "./pages/Register";
import CitizenDashboard from "./pages/CitizenDashboard";
import OfficerDashboard from "./pages/OfficerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import SubmitComplaint from "./pages/SubmitComplaint";
import ComplaintDetails from "./pages/ComplaintDetails";
import AdminComplaintDetails from "./pages/AdminComplaintDetails";
import ProtectedRoute from "./components/ui/ProtectedRoute";
import { Toaster } from "./components/ui/sonner";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/citizen" element={<ProtectedRoute allowedRoles={["citizen"]}><CitizenDashboard /></ProtectedRoute>} />
        <Route path="/officer" element={<ProtectedRoute allowedRoles={["officer"]}><OfficerDashboard /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute allowedRoles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/complaints/:id" element={<ProtectedRoute allowedRoles={["admin"]}><AdminComplaintDetails /></ProtectedRoute>} />
        <Route path="/submit" element={<ProtectedRoute allowedRoles={["citizen"]}><SubmitComplaint /></ProtectedRoute>} />
        <Route path="/complaint/:id" element={<ProtectedRoute allowedRoles={["citizen", "officer"]}><ComplaintDetails /></ProtectedRoute>} />
      </Routes>
      <Toaster />
    </BrowserRouter>
  );
}

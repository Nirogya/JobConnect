import { Routes, Route, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

import Jobs from "./pages/Jobs";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import PostJob from "./pages/PostJob";
import MyApplications from "./pages/MyApplications";
import Applicants from "./pages/Applicants";
import EmployerDashboard from "./pages/EmployerDashboard";
import EditJob from "./pages/EditJob";
import Apply from "./pages/Apply";
import Confirm from "./pages/Confirm";
import Success from "./pages/Success";

export default function App() {
  const location = useLocation();

  const authPages = ["/login", "/register", "/forgot-password"];
  const hideFooter = authPages.includes(location.pathname);

  return (
    <div className="app-layout">
      <Navbar />

      <main className="main-content">
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Jobs />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Employer-only routes */}
          <Route element={<ProtectedRoute allowedRoles={["employer"]} />}>
            <Route path="/employer-dashboard" element={<EmployerDashboard />} />
            <Route path="/post-job" element={<PostJob />} />
            <Route path="/edit-job/:jobId" element={<EditJob />} />
            <Route path="/jobs/:jobId/applicants" element={<Applicants />} />
          </Route>

          {/* Job seeker-only routes */}
          <Route element={<ProtectedRoute allowedRoles={["jobseeker"]} />}>
            <Route path="/my-applications" element={<MyApplications />} />
            <Route path="/jobs/:jobId/apply" element={<Apply />} />
          </Route>

          {/* Confirmation + success pages (all logged-in users) */}
          <Route element={<ProtectedRoute allowedRoles={["employer", "jobseeker"]} />}>
            <Route path="/confirm" element={<Confirm />} />
          </Route>
          <Route path="/success" element={<Success />} />
        </Routes>
      </main>

      {!hideFooter && <Footer />}
    </div>
  );
}
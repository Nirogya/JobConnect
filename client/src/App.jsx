
import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Jobs from "./pages/Jobs";
import Login from "./pages/Login";
import Register from "./pages/Register";
import PostJob from "./pages/PostJob";
import MyApplications from "./pages/MyApplications";
import Applicants from "./pages/Applicants";
import EmployerDashboard from "./pages/EmployerDashboard";

export default function App() {
  return (
    <>
      <Navbar />

      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Jobs />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Employer-only routes */}
        <Route element={<ProtectedRoute allowedRoles={["employer"]} />}>
          <Route
            path="/employer-dashboard"
            element={<EmployerDashboard />}
          />

          <Route path="/post-job" element={<PostJob />} />

          <Route
            path="/jobs/:jobId/applicants"
            element={<Applicants />}
          />
        </Route>

        {/* Job seeker-only routes */}
        <Route element={<ProtectedRoute allowedRoles={["jobseeker"]} />}>
          <Route
            path="/my-applications"
            element={<MyApplications />}
          />
        </Route>
      </Routes>
    </>
  );
}

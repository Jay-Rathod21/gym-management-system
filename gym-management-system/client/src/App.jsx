
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./App.css";

// Admin pages
import Home from "./pages/Home";
import Members from "./pages/Members";
import Trainers from "./pages/Trainers";
import MembershipPlans from "./pages/MembershipPlans";
import Attendance from "./pages/Attendance";
import Payments from "./pages/Payments";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import Renewals from "./pages/Renewals";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

// Public website pages
import PublicNavbar from "./public/PublicNavbar";
import PublicHome from "./public/Home";
import About from "./public/About";
import Services from "./public/Services";
import PublicMembershipPlans from "./public/MembershipPlans";

// Member portal pages
import MemberLogin from "./member/MemberLogin";
import MemberRegister from "./member/MemberRegister";
import MemberDashboard from "./member/pages/MemberDashboard";
import MyMembership from "./member/pages/MyMembership";
import MyAttendance from "./member/pages/MyAttendance";
import MyPayments from "./member/pages/MyPayments";
import MyProfile from "./member/pages/MyProfile";
import MyRenewals from "./member/pages/MyRenewals";

// Member portal layout
import MemberLayout from "./member/layout/MemberLayout";

// Admin route protection
function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!token || user?.role !== "Admin") {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// Member route protection
function MemberProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!token || user?.role !== "Member") {
    return <Navigate to="/member-login" replace />;
  }

  return children;
}

// Public website layout
function PublicLayout({ children }) {
  return (
    <>
      <PublicNavbar />
      {children}
    </>
  );
}

// Public homepage
function HomeRoute() {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (token && user?.role === "Admin") {
    return <Home />;
  }

  return (
    <PublicLayout>
      <PublicHome />
    </PublicLayout>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/member-login" element={<MemberLogin />} />
        <Route path="/member-register" element={<MemberRegister />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Public website */}
        <Route path="/" element={<HomeRoute />} />

        <Route
          path="/about"
          element={
            <PublicLayout>
              <About />
            </PublicLayout>
          }
        />

        <Route
          path="/services"
          element={
            <PublicLayout>
              <Services />
            </PublicLayout>
          }
        />

        <Route
          path="/membership-plans"
          element={
            <PublicLayout>
              <PublicMembershipPlans />
            </PublicLayout>
          }
        />

        {/* Admin portal */}
        <Route
          path="/members"
          element={
            <ProtectedRoute>
              <Members />
            </ProtectedRoute>
          }
        />

        <Route
          path="/trainers"
          element={
            <ProtectedRoute>
              <Trainers />
            </ProtectedRoute>
          }
        />

        <Route
          path="/membership"
          element={
            <ProtectedRoute>
              <MembershipPlans />
            </ProtectedRoute>
          }
        />

        <Route
          path="/attendance"
          element={
            <ProtectedRoute>
              <Attendance />
            </ProtectedRoute>
          }
        />

        <Route
          path="/payments"
          element={
            <ProtectedRoute>
              <Payments />
            </ProtectedRoute>
          }
        />

        <Route
          path="/renewals"
          element={
            <ProtectedRoute>
              <Renewals />
            </ProtectedRoute>
          }
        />

        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <Reports />
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />

        {/* Member portal - shared layout */}
        <Route
          path="/member"
          element={
            <MemberProtectedRoute>
              <MemberLayout />
            </MemberProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<MemberDashboard />} />
          <Route path="membership" element={<MyMembership />} />
          <Route path="attendance" element={<MyAttendance />} />
          <Route path="payments" element={<MyPayments />} />
          <Route path="profile" element={<MyProfile />} />
          <Route path="renewals" element={<MyRenewals />} />
        </Route>

        {/* Unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

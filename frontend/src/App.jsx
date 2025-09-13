import "./App.css";
import { AuthProvider } from "./contexts/AuthContext";
import LoginPage from "./Components/LoginPage";
import RegisterPage from "./Components/RegisterPage";
import UserDashboard from "./Components/UserDashboard";
import AdminDashboard from "./Components/AdminDashboard";
import StoreOwnerDashboard from "./Components/StoreOwnerDashboard";
import ProtectedRoute from "./Components/ProtectedRoute";
import ErrorBoundary from "./Components/ErrorBoundary";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Default route → Login Page */}
          <Route path="/" element={<Navigate to="/login" />} />

          {/* Auth Pages */}
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Redirect common misspellings */}
          <Route path="/AdminDashboard" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/UserDashboard" element={<Navigate to="/user/dashboard" replace />} />
          <Route path="/OwnerDashboard" element={<Navigate to="/owner/dashboard" replace />} />

          {/* Protected Routes */}
          <Route 
            path="/user/dashboard" 
            element={
              <ProtectedRoute allowedRoles={['user']}>
                <ErrorBoundary>
                  <UserDashboard />
                </ErrorBoundary>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/dashboard" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ErrorBoundary>
                  <AdminDashboard />
                </ErrorBoundary>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/owner/dashboard" 
            element={
              <ProtectedRoute allowedRoles={['owner']}>
                <ErrorBoundary>
                  <StoreOwnerDashboard />
                </ErrorBoundary>
              </ProtectedRoute>
            } 
          />

          {/* Unauthorized Page */}
          <Route 
            path="/unauthorized" 
            element={
              <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <div className="text-center">
                  <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
                  <p className="text-gray-600 mb-4">You don't have permission to access this page.</p>
                  <button 
                    onClick={() => window.history.back()}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    Go Back
                  </button>
                </div>
              </div>
            } 
          />

          {/* Catch-all route for debugging */}
          <Route 
            path="*" 
            element={
              <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <div className="text-center">
                  <h1 className="text-2xl font-bold text-gray-900 mb-4">Page Not Found</h1>
                  <p className="text-gray-600 mb-4">The page you're looking for doesn't exist.</p>
                  <p className="text-sm text-gray-500 mb-4">Current path: {window.location.pathname}</p>
                  <button 
                    onClick={() => window.location.href = '/login'}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    Go to Login
                  </button>
                </div>
              </div>
            } 
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;

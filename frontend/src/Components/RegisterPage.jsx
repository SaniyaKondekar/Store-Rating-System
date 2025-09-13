import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", address: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { register } = useAuth();

  // Validation
  const validate = () => {
    let newErrors = {};

    // Name
    if (!form.name) {
      newErrors.name = "Name is required";
    } else if (form.name.length < 20) {
      newErrors.name = "Name must be at least 20 characters";
    } else if (form.name.length > 60) {
      newErrors.name = "Name must not exceed 60 characters";
    }

    // Email
    if (!form.email) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Invalid email format";
    }

    // Address
    if (!form.address) {
      newErrors.address = "Address is required";
    } else if (form.address.length > 400) {
      newErrors.address = "Address must not exceed 400 characters";
    }

    // Password
    if (!form.password) {
      newErrors.password = "Password is required";
    } else if (form.password.length < 8 || form.password.length > 16) {
      newErrors.password = "Password must be 8–16 characters";
    } else if (!/[A-Z]/.test(form.password)) {
      newErrors.password = "Must include at least one uppercase letter";
    } else if (!/[!@#$%^&*(),.?\":{}|<>]/.test(form.password)) {
      newErrors.password = "Must include at least one special character";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    const result = await register(form.name, form.email, form.password, form.address);
    
    if (result.success) {
      alert("✅ Registration successful! Please login.");
      navigate("/login");
    } else {
      setErrors({ general: result.error });
    }
    setLoading(false);
  };

  return (
    <div className="relative flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 overflow-hidden">
      {/* Enhanced Background bubbles */}
      <div className="absolute w-72 h-72 bg-purple-300/30 rounded-full blur-3xl top-10 left-10 animate-pulse-slow"></div>
      <div className="absolute w-96 h-96 bg-pink-300/30 rounded-full blur-3xl bottom-10 right-10 animate-bounce"></div>
      <div className="absolute w-64 h-64 bg-blue-300/20 rounded-full blur-3xl top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-pulse"></div>

      {/* Enhanced Register Card */}
      <div className="relative z-10 card animate-fade-in p-8 w-full max-w-md mx-4">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full mx-auto mb-4 flex items-center justify-center">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Create Account</h2>
          <p className="text-gray-600">Join our Store Rating System</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Full Name */}
          <div>
            <label className="form-label">Full Name</label>
            <input
              type="text"
              placeholder="Enter your full name"
              className={`form-input ${errors.name ? "border-red-500 focus:ring-red-500 focus:border-red-500" : ""}`}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            {errors.name && (
              <p className="form-error">{errors.name}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="form-label">Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              className={`form-input ${errors.email ? "border-red-500 focus:ring-red-500 focus:border-red-500" : ""}`}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            {errors.email && (
              <p className="form-error">{errors.email}</p>
            )}
          </div>

          {/* Address */}
          <div>
            <label className="form-label">Address</label>
            <textarea
              rows="3"
              placeholder="Enter your address"
              className={`form-input ${errors.address ? "border-red-500 focus:ring-red-500 focus:border-red-500" : ""}`}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            ></textarea>
            {errors.address && (
              <p className="form-error">{errors.address}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="form-label">Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              className={`form-input ${errors.password ? "border-red-500 focus:ring-red-500 focus:border-red-500" : ""}`}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            {errors.password && (
              <p className="form-error">{errors.password}</p>
            )}
          </div>

          {/* Error Message */}
          {errors.general && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <div className="flex">
                <svg className="w-5 h-5 text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <p className="text-red-600 text-sm">{errors.general}</p>
              </div>
            </div>
          )}

          {/* Register Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full btn btn-primary py-3 text-lg font-semibold disabled:opacity-50 hover-lift"
          >
            {loading ? (
              <div className="flex items-center justify-center">
                <div className="loading-spinner w-5 h-5 mr-2"></div>
                Registering...
              </div>
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        {/* Login Redirect */}
        <div className="mt-8 text-center">
          <p className="text-gray-600">
            Already have an account?{" "}
            <button
              onClick={() => navigate("/login")}
              className="text-indigo-600 font-semibold hover:text-indigo-700 hover:underline transition-colors"
            >
              Sign in here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

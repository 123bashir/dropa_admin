import React, { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { authAPI } from "../utils/api";
import "./loginModern.css";

function Login() {
  const navigate = useNavigate();
  const { currentUser, updateUser } = useContext(AuthContext);

  useEffect(() => {
    if (currentUser) {
      navigate("/dashboard");
    }
  }, [currentUser, navigate]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const data = await authAPI.login(email, password);

      if (data.success) {
        setSuccess(data.message || "Login successful!");
        // Store complete user object in sessionStorage
        sessionStorage.setItem('user', JSON.stringify(data.user));
        setError("");
        setTimeout(() => {
          setSuccess("");
          updateUser(data.user);
          navigate("/dashboard");
        }, 1500); // Increased slightly for better visibility
      } else {
        setError(data.message || "Login failed");
        setSuccess("");
      }
    } catch (err) {
      setError(err.message || "Failed to login. Check your network or credentials.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      {/* Image section on right in desktop */}
      <div className="login-image-section">
        <img src="/dropaa.jpg" alt="Login Illustration" />
        <div className="login-info">
          <h2 style={{ color: "#fff", textShadow: "0 2px 4px rgba(0,0,0,0.5)" }}>Dropa-Admin Dashboard</h2>
          <p style={{ color: "#fff", fontWeight: "600", textShadow: "0 1px 2px rgba(0,0,0,0.5)" }}>Fastest logistics service for your business.</p>

          <div style={{ marginTop: "2rem" }}>


          </div>
        </div>
      </div>
      {/* Form section on left in desktop */}
      <div className="login-form-section">
        <div className="login-form-box">
          <h1> Dropa-Admin Login</h1>
          <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>

            <div>Enter your Email and password</div>
          </div>
          <form onSubmit={handleSubmit}>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button type="submit" disabled={isLoading}>
              {isLoading ? "Loading..." : "Login"}
            </button>
          </form>
          {success && (
            <div style={{
              background: "#10b981", // More vibrant green
              color: "#fff",
              padding: "1rem 2rem",
              borderRadius: "12px",
              textAlign: "center",
              marginTop: "1rem",
              fontWeight: "bold",
              boxShadow: "0 10px 25px rgba(16,185,129,0.3)",
              position: "fixed",
              top: "20px",
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 9999,
              border: "2px solid rgba(255,255,255,0.2)",
              animation: "fadeInUp 0.3s ease-out"
            }}>
              <div style={{ fontSize: "1.2rem", marginBottom: "4px" }}>✅ Success!</div>
              <div>{success}</div>
            </div>
          )}
          {error && (
            <div style={{
              background: "#ef4444",
              color: "#fff",
              padding: "0.75rem 1.2rem",
              borderRadius: "8px",
              textAlign: "center",
              marginTop: "1rem",
              fontWeight: "bold",
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
              position: "fixed",
              top: "2rem",
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 9999,
              animation: "fadeIn 0.3s ease-out"
            }}>
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Login;

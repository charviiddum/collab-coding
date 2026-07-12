//frontend>src>pages>Login.js
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (data.accessToken) {
        localStorage.setItem("accessToken", data.accessToken);
        localStorage.setItem("refreshToken", data.refreshToken);
        localStorage.setItem("userId", data.userId);
        localStorage.setItem("username", data.username);

        navigate("/dashboard");
      } else {
        alert(data.message || "Login failed");
      }
    } catch (err) {
      console.error(err);
      alert(`Cannot reach backend at ${API_URL}. Make sure the backend server is running.`);
    }
  };

  return (
    <div className="auth-container">
      <div className="card">
        <h2>Login</h2>

        <input className="input" placeholder="Email" onChange={(e)=>setEmail(e.target.value)} />
        <input className="input" type="password" placeholder="Password" onChange={(e)=>setPassword(e.target.value)} />

        <button className="button" onClick={handleLogin}>Login</button>

        <p>Don't have an account? <Link to="/register">Register</Link></p>
      </div>
    </div>
  );
};

export default Login;

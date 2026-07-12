//frontend>src>pages>Register.js
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const Register = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const navigate = useNavigate();

  const handleRegister = async () => {
    try {
      const res = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({username, email, password }),
      });

      const data = await res.json();

      if (data.email) {
        alert("Registered successfully!");
        navigate("/");
      } else {
        alert(data.message || "Registration failed");
      }
    } catch (err) {
      console.error(err);
      alert(`Cannot reach backend at ${API_URL}. Make sure the backend server is running.`);
    }
  };

  return (
    <div className="auth-container">
      <div className="card">
        <h2>Register</h2>

        <input className="input" placeholder="Username" onChange={(e)=>setUsername(e.target.value)} />
        <input className="input" placeholder="Email" onChange={(e)=>setEmail(e.target.value)} />
        <input className="input" type="password" placeholder="Password" onChange={(e)=>setPassword(e.target.value)} />

        <button className="button" onClick={handleRegister}>Register</button>
      </div>
      <p>
        Already have an account? <Link to="/">Login</Link>
      </p>
    </div>
  );
};

export default Register;

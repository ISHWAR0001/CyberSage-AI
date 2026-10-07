import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../features/auth/authService";
import useAuthStore from "../features/auth/authStore";
import { GoogleLogin } from "@react-oauth/google";
import { googleLogin } from "../features/auth/authService";
import { socket } from "../socket";

function Login() {
  const navigate = useNavigate();

  const { setAuth, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard", {
        replace: true,
      });
    }
  }, [isAuthenticated, navigate]);

  const [sessionMessage, setSessionMessage] = useState("");

  useEffect(() => {
    const expired = localStorage.getItem("sessionExpired");

    if (expired === "true") {
      setSessionMessage(
        "Session expired due to inactivity. Please login again.",
      );

      localStorage.removeItem("sessionExpired");
    }
  }, []);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await loginUser({
        ...formData,
        socketId: socket.id,
      });

      console.log(response);

      setAuth(response);

      alert("Login Success");

      navigate("/dashboard");
    } catch (error) {
      console.log(error);

      if (error.response) {
        alert(error.response.data.message);
      } else {
        alert(error.message);
      }
    }
  };

  useEffect(() => {
    socket.on("connect", () => {
      console.log("SOCKET ID =", socket.id);
    });

    return () => {
      socket.off("connect");
    };
  }, []);

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const response = await googleLogin(
        credentialResponse.credential,
        socket.id,
      );

      setAuth(response);

      navigate("/dashboard");
    } catch (error) {
      console.log(error);

      alert(error.response?.data?.message || "Google Login Failed");
    }
  };

  return (
    <div>
      <h1>Login</h1>

      {sessionMessage && (
        <div
          style={{
            color: "red",
            textAlign: "center",
            marginBottom: "15px",
            fontWeight: "bold",
          }}
        >
          {sessionMessage}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <input
          type="email"
          name="email"
          placeholder="Email"
          onChange={handleChange}
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          onChange={handleChange}
        />

        <button type="submit">Login</button>
        <div style={{ marginTop: "20px" }}>
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => {
              alert("Google Login Failed");
            }}
          />
        </div>
        <p>
          <Link to="/forgot-password">Forgot Password?</Link>
        </p>
        <p>
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </form>
    </div>
  );
}

export default Login;

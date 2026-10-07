import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { forgotPassword } from "../features/auth/authService";
import useAuthStore from "../features/auth/authStore";

function ForgotPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const resetLinkSent = sessionStorage.getItem("resetLinkSent");

    if (resetLinkSent === "true") {
      sessionStorage.removeItem("resetLinkSent");
      navigate("/", { replace: true });
    }
  }, [navigate]);

  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard", {
        replace: true,
      });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await forgotPassword(email);

      sessionStorage.setItem("resetLinkSent", "true");

      setSuccessMessage(
        "Password reset link has been sent to your email address.",
      );

      setEmail("");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to send reset link");
    }
  };

  return (
    <div>
      {successMessage ? (
        <>
          <h2
            style={{
              color: "green",
              textAlign: "center",
            }}
          >
            Reset Link Sent 📧
          </h2>

          <p
            style={{
              textAlign: "center",
              fontSize: "18px",
            }}
          >
            Password reset link has been sent to your email address.
          </p>
        </>
      ) : (
        <>
          <h1>Forgot Password</h1>

          <form onSubmit={handleSubmit}>
            <input
              type="email"
              placeholder="Enter Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <button type="submit">Send Reset Link</button>
          </form>
        </>
      )}
    </div>
  );
}

export default ForgotPassword;

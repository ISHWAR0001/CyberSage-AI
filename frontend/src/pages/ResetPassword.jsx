import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { resetPassword } from "../features/auth/authService";

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [successMessage, setSuccessMessage] = useState("");

  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });

  useEffect(() => {
    const passwordResetCompleted = sessionStorage.getItem(
      "passwordResetCompleted"
    );

    if (passwordResetCompleted === "true") {
      sessionStorage.removeItem("passwordResetCompleted");

      navigate("/", { replace: true });
    }
  }, [navigate]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await resetPassword(token, formData);

      sessionStorage.setItem(
        "passwordResetCompleted",
        "true"
      );

      setSuccessMessage(
        "Password has been reset successfully."
      );

      setFormData({
        password: "",
        confirmPassword: "",
      });

      setTimeout(() => {
        navigate("/", { replace: true });
      }, 3000);
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Reset Password Failed"
      );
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
            Password Reset Successful 🎉
          </h2>

          <p
            style={{
              textAlign: "center",
              fontSize: "18px",
            }}
          >
            Your password has been updated successfully.
            Redirecting to login...
          </p>
        </>
      ) : (
        <>
          <h1>Reset Password</h1>

          <form onSubmit={handleSubmit}>
            <input
              type="password"
              name="password"
              placeholder="New Password"
              value={formData.password}
              onChange={handleChange}
            />

            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm Password"
              value={formData.confirmPassword}
              onChange={handleChange}
            />

            <button type="submit">
              Reset Password
            </button>
          </form>
        </>
      )}
    </div>
  );
}

export default ResetPassword;
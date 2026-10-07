import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../features/auth/authService";
import useAuthStore from "../features/auth/authStore";

function Register() {
  const navigate = useNavigate();

  useEffect(() => {
    const registrationCompleted = sessionStorage.getItem(
      "registrationCompleted",
    );

    if (registrationCompleted === "true") {
      sessionStorage.removeItem("registrationCompleted");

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

  const [successMessage, setSuccessMessage] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      await registerUser(formData);

      sessionStorage.setItem("registrationCompleted", "true");

      setSuccessMessage("Registration successful. Please verify your email.");

      setFormData({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
      });
    } catch (error) {
      console.log(error);

      if (error.response?.data?.errors) {
        alert(error.response.data.errors[0].message);
      } else {
        alert(error.response?.data?.message || "Registration Failed");
      }
    } finally {
      setLoading(false);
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
            Registration Successful 🎉
          </h2>

          <p
            style={{
              textAlign: "center",
              fontSize: "18px",
            }}
          >
            Verification link has been sent to your email address.
          </p>
        </>
      ) : (
        <>
          <h1>Create Account</h1>

          <form onSubmit={handleSubmit}>
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={formData.name}
              onChange={handleChange}
            />

            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleChange}
            />

            <input
              type="password"
              name="password"
              placeholder="Password"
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
              {loading ? "Creating Account..." : "Register"}
            </button>
          </form>

          <p>
            Already have an account? <Link to="/">Login</Link>
          </p>
        </>
      )}
    </div>
  );
}

export default Register;

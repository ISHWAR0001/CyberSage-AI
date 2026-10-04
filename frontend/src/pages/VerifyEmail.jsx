import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { verifyEmail } from "../features/auth/authService";

function VerifyEmail() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let timer;

    const verify = async () => {
      try {
        await verifyEmail(token);

        setSuccess(true);
        setMessage("Email verified successfully. Redirecting to login...");

        timer = setTimeout(() => {
          navigate("/", { replace: true });
        }, 3000);
      } catch (error) {
        setSuccess(false);
        setMessage(error?.response?.data?.message || "Verification failed");
      } finally {
        setLoading(false);
      }
    };

    verify();

    return () => clearTimeout(timer);
  }, [token, navigate]);

  if (loading) {
    return <h2>Verifying Email...</h2>;
  }

  return (
    <div>
      <h1>Email Verification</h1>
      <h2>{success ? "✅ Success" : "❌ Failed"}</h2>
      <p>{message}</p>
    </div>
  );
}

export default VerifyEmail;
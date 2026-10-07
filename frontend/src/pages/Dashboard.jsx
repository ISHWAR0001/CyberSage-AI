import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import useAuthStore from "../features/auth/authStore";
import { logoutUser } from "../features/auth/authService";

function Dashboard() {
  const navigate = useNavigate();
  const [sessionExpired, setSessionExpired] = useState(false);

  const { user, logout } = useAuthStore();

  const clearUserSession = () => {
    logout();

    sessionStorage.clear();

    localStorage.removeItem("cybersage-auth");
  };

  const handleLogout = async () => {
    try {
      await logoutUser();

      clearUserSession();

      navigate("/", {
        replace: true,
      });
    } catch (error) {
      console.log(error);
    }
  };

  // Inactivity Logout
  useEffect(() => {
    let timer;

    const logoutAfterInactivity = async () => {
      try {
        await logoutUser();

        setSessionExpired(true);
      } catch (error) {
        console.log(error);
      }
    };

    const resetTimer = () => {
      clearTimeout(timer);

      timer = setTimeout(
        logoutAfterInactivity,
        15 * 60 * 1000,
      );
    };

    const events = ["mousemove", "keydown", "click", "scroll"];

    events.forEach((event) => window.addEventListener(event, resetTimer));

    resetTimer();

    return () => {
      clearTimeout(timer);

      events.forEach((event) => window.removeEventListener(event, resetTimer));
    };
  }, []);

  if (sessionExpired) {
    return (
      <div>
        <h2
          style={{
            color: "green",
            textAlign: "center",
          }}
        >
          Session Expired
        </h2>

        <p
          style={{
            textAlign: "center",
            fontSize: "18px",
          }}
        >
          Your session has expired due to inactivity.
        </p>

        <div
          style={{
            textAlign: "center",
          }}
        >
          <button
            onClick={() => {
              clearUserSession();

              navigate("/", {
                replace: true,
              });
            }}
          >
            Login Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1>CyberSage Dashboard</h1>

      <h2>{user?.name}</h2>

      <p>{user?.email}</p>

      <p>{user?.role}</p>

      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}

export default Dashboard;

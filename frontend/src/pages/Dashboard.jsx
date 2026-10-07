import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import useAuthStore from "../features/auth/authStore";
import { logoutUser } from "../features/auth/authService";
import { getMyDevices } from "../features/auth/authService";
import { logoutDevice } from "../features/auth/authService";

function Dashboard() {
  const navigate = useNavigate();
  const [devices, setDevices] = useState([]);
  const { user, logout } = useAuthStore();

  const clearUserSession = () => {
    logout();

    sessionStorage.clear();

    localStorage.removeItem("cybersage-auth");
  };

  const handleLogout = async () => {
    try {
      await logoutUser();

      localStorage.removeItem("sessionExpired");

      clearUserSession();

      navigate("/", {
        replace: true,
      });
    } catch (error) {
      console.log(error);
    }
  };

  // Logout from a specific device

  const handleLogoutDevice = async (deviceId) => {
    try {
      await logoutDevice(deviceId);

      setDevices((prev) => prev.filter((device) => device._id !== deviceId));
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

        localStorage.setItem("sessionExpired", "true");

        logout();

        localStorage.removeItem("cybersage-auth");

        navigate("/", {
          replace: true,
        });
      } catch (error) {
        console.log(error);
      }
    };

    const resetTimer = () => {
      clearTimeout(timer);

      timer = setTimeout(logoutAfterInactivity, 15 * 60 * 1000);
    };

    const events = ["mousemove", "keydown", "click", "scroll"];

    events.forEach((event) => window.addEventListener(event, resetTimer));

    resetTimer();

    return () => {
      clearTimeout(timer);

      events.forEach((event) => window.removeEventListener(event, resetTimer));
    };
  }, []);

  // Fetch User Devices

  useEffect(() => {
    const fetchDevices = async () => {
      try {
        const response = await getMyDevices();

        setDevices(response.devices);
      } catch (error) {
        console.log(error);
      }
    };

    fetchDevices();
  }, []);

  return (
    <div>
      <h1>CyberSage Dashboard</h1>

      <h2>{user?.name}</h2>

      <p>{user?.email}</p>

      <p>{user?.role}</p>

      <button onClick={handleLogout}>Logout</button>

      <h2>Active Sessions</h2>

      {devices.map((device) => (
        <div
          key={device._id}
          style={{
            border: "1px solid #ccc",
            padding: "10px",
            marginBottom: "10px",
          }}
        >
          <p>
            <strong>Device:</strong> {device.deviceInfo || "Unknown Device"}
          </p>

          <p>
            <strong>IP:</strong> {device.ipAddress || "Unknown IP"}
          </p>

          <p>
            <strong>Last Activity:</strong>{" "}
            {new Date(device.lastActivity).toLocaleString()}
          </p>

          <button onClick={() => handleLogoutDevice(device._id)}>
            Logout Device
          </button>
        </div>
      ))}
    </div>
  );
}

export default Dashboard;

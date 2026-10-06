import { useNavigate } from "react-router-dom";

import useAuthStore from "../features/auth/authStore";
import { logoutUser } from "../features/auth/authService";

function Dashboard() {
  const navigate = useNavigate();

  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    try {
      await logoutUser();

      logout();

      navigate("/", { replace: true });
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div>
      <h1>CyberSage Dashboard</h1>

      <h2>{user?.name}</h2>

      <p>{user?.email}</p>

      <p>{user?.role}</p>

      <button onClick={handleLogout}>
        Logout
      </button>
    </div>
  );
}

export default Dashboard;
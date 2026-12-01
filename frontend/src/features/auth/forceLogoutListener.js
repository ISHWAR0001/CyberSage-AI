
import { socket } from "../../socket";
import useAuthStore from "./authStore";

let listenerRegistered = false;

export const registerForceLogoutListener = () => {
  if (listenerRegistered) return;

  listenerRegistered = true;

  const registerCurrentSession = () => {
    const accessToken = useAuthStore.getState().accessToken;

    if (accessToken && socket.connected) {
      socket.emit("registerSession", { accessToken });
    }
  };

  // Register listeners before connecting.
  socket.on("forceLogout", (data) => {
    useAuthStore.getState().logout();

    sessionStorage.clear();
    localStorage.removeItem("cybersage-auth");
    localStorage.setItem("sessionExpired", "true");

    socket.disconnect();
    window.location.replace("/");
  });

  socket.on("connect", registerCurrentSession);

  if (!socket.connected) {
    socket.connect();
  } else {
    registerCurrentSession();
  }
};

import { socket } from "./socket";
import useAuthStore from "./features/auth/authStore";

let listenerRegistered = false;

export const registerSocketListeners = () => {
  if (listenerRegistered) return;
  listenerRegistered = true;

  socket.on("forceLogout", (data) => {
    useAuthStore.getState().logout();

    sessionStorage.clear();
    localStorage.removeItem("cybersage-auth");

    // Let the login page show the reason for logout.
    localStorage.setItem(
      "sessionExpired",
      data?.message || "Your session was logged out.",
    );

    socket.disconnect();
    window.location.replace("/");
  });
};

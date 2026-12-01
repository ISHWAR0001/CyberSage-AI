import { create } from "zustand";
import { persist } from "zustand/middleware";
import { socket } from "../../socket";

const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,

      setAuth: (data) => {
        set({
          user: data.user,
          accessToken: data.accessToken,
          refreshToken: data.refreshToken ?? null,
          isAuthenticated: true,
        });

        if (socket.connected) {
          socket.emit("registerSession", {
            accessToken: data.accessToken,
          });
        } else {
          socket.connect();
        }
      },

      logout: () =>
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: "cybersage-auth",
    },
  ),
);

// Listen for password reset completed in another browser tab.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === "cybersage-password-reset" && event.newValue) {
      useAuthStore.getState().logout();

      // Redirect the original tab to Login.
      window.location.replace("/");
    }
  });
}

export default useAuthStore;

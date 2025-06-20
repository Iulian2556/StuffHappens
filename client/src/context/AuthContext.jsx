import { createContext, useState, useEffect } from "react";

import { PopUpMessage } from "../components/MessageComponent";

import API from "../services/API.mjs";

// Create the AuthContext
const AuthContext = createContext({
  user: null,
  logOut: async () => {},
});

// AuthProvider component to wrap the app and provide auth state
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  // On mount, check if user info is saved
  useEffect(() => {
    async function isLogged() {
      try {
        const { user } = await API.getUserInfo();
        setUser(user);
        setMessage({
          type: "success",
          position: "top-center",
          auto_hide: true,
          delay: 500,
          msg: `Welcome, ${user.username}!`,
        });
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    isLogged();
  }, []);

  // LogIn function: set user data
  async function logIn(credentials) {
    try {
      const { user } = await API.logIn(credentials);
      setUser(user);
      setMessage({
        type: "success",
        position: "top-center",
        auto_hide: true,
        delay: 1000,
        msg: `Welcome, ${user.username}!`,
      });
    } catch (err) {
      setMessage({
        type: "danger",
        position: "top-center",
        auto_hide: true,
        delay: 1000,
        msg: "Login failed.",
      });
      throw err; // rethrow to let caller handle
    }
  }

  // LogOut function: clears user data
  async function logOut() {
    try {
      const data = await API.logOut();
      setMessage({
        type: "success",
        position: "top-center",
        auto_hide: true,
        delay: 500,
        msg: data.message,
      });
      setUser(null);
    } catch (err) {
      setMessage({
        type: "danger",
        position: "top-center",
        auto_hide: true,
        delay: 1000,
        msg: "Login failed.",
      });
      throw err; // rethrow to let caller handle}
    }
  }

  // While loading user data from storage, don't render children to avoid flicker
  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <AuthContext.Provider value={{ user, logIn, logOut }}>
      <PopUpMessage message={message} />
      <>
        {children} {/* Renders any nested components */}
      </>
    </AuthContext.Provider>
  );
}

export default AuthContext;

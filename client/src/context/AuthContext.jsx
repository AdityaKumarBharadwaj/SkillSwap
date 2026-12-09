import { createContext, useCallback, useState } from "react";
import axios from "axios";

// 1. CREATE THE CONTEXT
// This creates a "global box" where we can store user info.
const AuthContext = createContext();

// 2. THE PROVIDER (THE WRAPPER)
// This component wraps your whole app so every page can access the user info.
export const AuthProvider = ({ children }) => {
  // Load any saved user lazily so initial render has user state immediately
  const [user, setUser] = useState(() => {
    try {
      const storedUser = localStorage.getItem("user");
      return storedUser ? JSON.parse(storedUser) : null;
    } catch {
      return null;
    }
  });

  // Merge fresh profile fields into the stored user while preserving the JWT token
  const syncUser = useCallback((profileData) => {
    if (!profileData) return;
    setUser((prev) => {
      const base = prev || {};
      const updated = {
        ...base,
        ...profileData,
        token: profileData.token || base.token,
      };
      localStorage.setItem("user", JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Fetch the latest user profile (e.g. updated timeCredits) from the backend
  const refreshUser = useCallback(async () => {
    try {
      const storedUser = localStorage.getItem("user");
      const token = storedUser ? JSON.parse(storedUser)?.token : null;
      if (!token) return;

      const { data } = await axios.get("http://localhost:5000/api/auth/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      syncUser(data);
    } catch (error) {
      if (error.response?.status === 401) {
        setUser(null);
        localStorage.removeItem("user");
      }
    }
  }, [syncUser]);

  // 4. LOGIN FUNCTION
  // Use this when an existing user wants to sign in.
  const login = async (email, password) => {
    try {
      // Send email/password to your backend server
      const { data } = await axios.post("http://localhost:5000/api/auth/login", {
        email,
        password,
      });

      // If correct, save the user info in our state variable
      setUser(data);
      // Also save it to the browser's storage so they stay logged in if they refresh
      localStorage.setItem("user", JSON.stringify(data));

      return { success: true }; // Tell the login page "It worked!"
    } catch (error) {
      // If it failed (wrong password), return the error message
      return {
        success: false,
        error: error.response?.data?.message || "Login failed",
      };
    }
  };

  // 5. REGISTER FUNCTION
  // Use this when a new person wants to create an account.
  const register = async (name, email, password, location) => {
    try {
      // Send the new details to the backend to create the user
      const { data } = await axios.post("http://localhost:5000/api/auth/register", {
        name,
        email,
        password,
        location,
      });

      // If successful, log them in immediately
      setUser(data);
      localStorage.setItem("user", JSON.stringify(data));

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || "Registration failed",
      };
    }
  };

  // 6. LOGOUT FUNCTION
  // Clears the user data to sign them out.
  const logout = useCallback(() => {
    setUser(null); // Clear the state
    localStorage.removeItem("user"); // Clear the browser storage
  }, []);

  // 7. SHARE THE TOOLS
  // This part actually shares the 'user' data and the functions (login, register, logout, syncUser, refreshUser)
  // with the rest of your app.
  return (
    <AuthContext.Provider value={{ user, login, register, logout, syncUser, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;

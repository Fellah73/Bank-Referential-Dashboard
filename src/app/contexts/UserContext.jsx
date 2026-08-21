"use client";
import config from "../config/environment";
import Cookies from "js-cookie";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { permissions } from "./Context.static"; 

const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const isFetching = useRef(false);

  useEffect(() => {
    if (isFetching.current) return;

    const fetchUser = async () => {
      isFetching.current = true;
      try {
        const res = await fetch(`${config.apiUrl}/auth/me`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        });

        if (!res.ok) {
          const errorData = await res.text();
          console.error("Failed to fetch user:", res.status, errorData);
          setUser(null);
          return;
        }

        const data = await res.json();

        if (!data.success) {
          console.error("API responded with success: false", data);
        }

        setUser(res.ok && data.success ? data.data : null);
      } catch (error) {
        console.error("Error fetching user:", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [isFetching]);

  const accessRoles = (pageName) => {
    const allowedRoles = permissions[pageName];
    if (!allowedRoles) return false;
    return allowedRoles.includes(user?.role);
  };

  const logout = async (router) => {
    try {
      const res = await fetch(`${config.apiUrl}/auth/logout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      const data = await res.json();
      if (data.success) {
        Cookies.remove("authToken", {
          path: "/",
          secure: true,
          sameSite: "none",
        });
        setUser(null);
        router?.push("/login");
      }
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

  return (
    <UserContext.Provider
      value={{ user, setUser, loading, accessRoles, logout }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) throw new Error("useUser must be used within a UserProvider");
  return context;
}

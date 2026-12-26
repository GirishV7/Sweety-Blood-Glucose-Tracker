
import {
  useEffect,
  useState
} from "react";

import type { ReactNode } from "react";
import type { User, LoginInput } from "../types";

import {
  loginUser,
  getCurrentUser
} from "../services/authService";

import { AuthContext } from "./authContextBase";

export const AuthProvider = ({
  children
}: {
  children: ReactNode;
}) => {
  const [user, setUser] = useState<User | null>(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
    };

    window.addEventListener(
      "sweety:unauthorized",
      handleUnauthorized
    );

    let active = true;

    const restoreSession = async () => {
      try {
        const token = localStorage.getItem(
          "sweety_token"
        );

        if (token) {
          const currentUser = await getCurrentUser();

          if (active) {
            setUser(currentUser);
          }
        }
      } catch {
        if (active) {
          localStorage.removeItem("sweety_token");
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      active = false;

      window.removeEventListener(
        "sweety:unauthorized",
        handleUnauthorized
      );
    };
  }, []);

  const login = async (data: LoginInput) => {
    const response = await loginUser(data);

    localStorage.setItem(
      "sweety_token",
      response.token
    );

    setUser(response.user);
  };

  const logout = () => {
    localStorage.removeItem("sweety_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

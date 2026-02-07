import { useState, useEffect } from "react";
import API from "../api";

export function useAuth() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token"); 
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1])); // simple decode JWT
        setUser({ _id: payload.id, name: payload.name, email: payload.email });
      } catch (err) {
        console.error(err);
        setUser(null);``
      }
    }
  }, []);

  return { user };
}

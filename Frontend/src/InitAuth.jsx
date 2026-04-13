import { useEffect } from "react";
import { useAuthStore } from "./store/useAuthStore";

const InitAuth = () => {
  const checkAuth = useAuthStore((state) => state.checkAuth);

  useEffect(() => {
    checkAuth();
  }, []);

  return null;
}

export default InitAuth;
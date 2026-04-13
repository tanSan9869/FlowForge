import { useEffect } from "react";

export function useRealtime(callback) {
  useEffect(() => {
    if (typeof callback === "function") {
      callback();
    }
  }, [callback]);
}

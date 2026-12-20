import { useRef, useState } from "react";
import "../styles/Profile.css";
export const getError = (err) =>
  err.response?.data?.error || err.response?.data?.message || err.message;
export default function useToast() {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);
  const showToast = (message, type = "error") => {
    clearTimeout(timer.current);
    setToast({ message, type });
    timer.current = setTimeout(() => setToast(null), 2500);
  };
  const toastElement = toast && (
    <div role="alert" className={`custom-toast ${toast.type}`}>
      {toast.message}
    </div>
  );
  return [toastElement, showToast];
}
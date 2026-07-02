import { Navigate, useLocation } from "react-router-dom";
import { storage } from "../services/storage";

export default function ProtectedRoute({ children }) {
  const location = useLocation();
  const auth = storage.getAuth();

  if (!auth?.isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}

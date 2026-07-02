import { storage } from "../services/storage";

export function useAuthUser() {
  return storage.getAuth();
}

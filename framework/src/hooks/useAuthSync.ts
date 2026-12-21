import { useEffect } from "react";

import { AUTH_STORAGE_KEY } from "../storage";
import { useAuthStore } from "../store/authStore";

export function useAuthSync(): void {
    const restoreAuth = useAuthStore((state) => state.restoreAuth);

    useEffect(() => {
        restoreAuth();

        function handleStorageChange(event: StorageEvent): void {
            if (event.key !== AUTH_STORAGE_KEY && event.key !== null) {
                return;
            }

            try {
                if (event.storageArea !== localStorage) {
                    return;
                }
            } catch (error) {
                console.warn("Не удалось получить доступ к localStorage:", error);
                return;
            }

            restoreAuth();
        }

        window.addEventListener("storage", handleStorageChange);

        return () => {
            window.removeEventListener("storage", handleStorageChange);
        };
    }, [restoreAuth]);
}

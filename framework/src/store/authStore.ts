import { create } from "zustand";

import { TEST_USER } from "../auth";
import { clearAuthData, getSavedEmail, saveAuthData } from "../storage";

interface AuthState {
    email: string | null;
    login: (email: string, remember: boolean) => void;
    logout: () => void;
    restoreAuth: () => void;
}

function getAuthenticatedEmail(): string | null {
    const savedEmail = getSavedEmail();

    return savedEmail === TEST_USER.email ? savedEmail : null;
}

export const useAuthStore = create<AuthState>((set) => ({
    email: null,

    login: (email, remember) => {
        saveAuthData(email, remember);

        set({ email });
    },

    logout: () => {
        clearAuthData();

        set({ email: null });
    },

    restoreAuth: () => {
        const email = getAuthenticatedEmail();

        set({ email });
    },
}));

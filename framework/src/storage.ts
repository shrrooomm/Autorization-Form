export const AUTH_STORAGE_KEY = "authEmail";

export function clearAuthData(): void {
    try {
        localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch (error) {
        console.warn("Не удалось очистить localStorage:", error);
    }

    try {
        sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } catch (error) {
        console.warn("Не удалось очистить sessionStorage:", error);
    }
}

export function saveAuthData(email: string, remember: boolean): void {
    clearAuthData();

    try {
        const storage = remember ? localStorage : sessionStorage;

        storage.setItem(AUTH_STORAGE_KEY, email);
    } catch (error) {
        console.warn("Не удалось сохранить состояние входа:", error);
    }
}

export function getSavedEmail(): string | null {
    let savedEmail: string | null = null;

    try {
        savedEmail = localStorage.getItem(AUTH_STORAGE_KEY);
    } catch (error) {
        console.warn("Не удалось прочитать localStorage:", error);
    }

    if (savedEmail === null) {
        try {
            savedEmail = sessionStorage.getItem(AUTH_STORAGE_KEY);
        } catch (error) {
            console.warn("Не удалось прочитать sessionStorage:", error);
        }
    }

    return savedEmail;
}

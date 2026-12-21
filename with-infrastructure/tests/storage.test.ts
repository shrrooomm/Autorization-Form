import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AUTH_STORAGE_KEY, clearAuthData, getSavedEmail, saveAuthData } from "../src/storage";

const email = "volkov@gmail.com";

function createStorageMock() {
    return {
        getItem: vi.fn<(key: string) => string | null>().mockReturnValue(null),
        setItem: vi.fn<(key: string, value: string) => void>(),
        removeItem: vi.fn<(key: string) => void>(),
    };
}

let localStorageMock: ReturnType<typeof createStorageMock>;
let sessionStorageMock: ReturnType<typeof createStorageMock>;

beforeEach(() => {
    localStorageMock = createStorageMock();
    sessionStorageMock = createStorageMock();

    vi.stubGlobal("localStorage", localStorageMock);
    vi.stubGlobal("sessionStorage", sessionStorageMock);

    vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe("saveAuthData", () => {
    it("сохраняет email в localStorage при включённом сохранении сессии", () => {
        saveAuthData(email, true);

        expect(localStorageMock.setItem).toHaveBeenCalledWith(AUTH_STORAGE_KEY, email);
        expect(sessionStorageMock.setItem).not.toHaveBeenCalled();
    });

    it("сохраняет email в sessionStorage при выключенном сохранении сессии", () => {
        saveAuthData(email, false);

        expect(sessionStorageMock.setItem).toHaveBeenCalledWith(AUTH_STORAGE_KEY, email);
        expect(localStorageMock.setItem).not.toHaveBeenCalled();
    });

    it("очищает оба хранилища при сохранении данных", () => {
        saveAuthData(email, true);

        expect(localStorageMock.removeItem).toHaveBeenCalledWith(AUTH_STORAGE_KEY);
        expect(sessionStorageMock.removeItem).toHaveBeenCalledWith(AUTH_STORAGE_KEY);
    });

    it("обрабатывает ошибку сохранения данных", () => {
        localStorageMock.setItem.mockImplementation(() => {
            throw new Error("Хранилище недоступно");
        });

        expect(() => {
            saveAuthData(email, true);
        }).not.toThrow();
        expect(console.warn).toHaveBeenCalled();
    });
});

describe("clearAuthData", () => {
    it("удаляет данные из обоих хранилищ", () => {
        clearAuthData();

        expect(localStorageMock.removeItem).toHaveBeenCalledWith(AUTH_STORAGE_KEY);
        expect(sessionStorageMock.removeItem).toHaveBeenCalledWith(AUTH_STORAGE_KEY);
    });

    it("очищает sessionStorage даже при ошибке очистки localStorage", () => {
        localStorageMock.removeItem.mockImplementation(() => {
            throw new Error("Хранилище недоступно");
        });

        expect(() => {
            clearAuthData();
        }).not.toThrow();
        expect(sessionStorageMock.removeItem).toHaveBeenCalledWith(AUTH_STORAGE_KEY);
        expect(console.warn).toHaveBeenCalled();
    });
});

describe("getSavedEmail", () => {
    it("возвращает email из localStorage", () => {
        localStorageMock.getItem.mockReturnValue(email);

        expect(getSavedEmail()).toBe(email);
        expect(localStorageMock.getItem).toHaveBeenCalledWith(AUTH_STORAGE_KEY);
    });

    it("возвращает email из sessionStorage при отсутствии данных в localStorage", () => {
        sessionStorageMock.getItem.mockReturnValue(email);

        expect(getSavedEmail()).toBe(email);
        expect(sessionStorageMock.getItem).toHaveBeenCalledWith(AUTH_STORAGE_KEY);
    });

    it("отдаёт приоритет localStorage перед sessionStorage", () => {
        localStorageMock.getItem.mockReturnValue(email);
        sessionStorageMock.getItem.mockReturnValue("another@gmail.com");

        expect(getSavedEmail()).toBe(email);
        expect(sessionStorageMock.getItem).not.toHaveBeenCalled();
    });

    it("возвращает null при отсутствии сохранённых данных", () => {
        expect(getSavedEmail()).toBeNull();
    });
});

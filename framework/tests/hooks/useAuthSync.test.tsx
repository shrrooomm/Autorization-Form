/**
 * @vitest-environment jsdom
 */

import "../components/setup";

import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { TEST_USER } from "../../src/auth";
import { useAuthSync } from "../../src/hooks/useAuthSync";
import { AUTH_STORAGE_KEY, saveAuthData } from "../../src/storage";
import { useAuthStore } from "../../src/store/authStore";

beforeEach(() => {
    useAuthStore.getState().logout();
});

describe("Хук useAuthSync", () => {
    it("восстанавливает авторизацию из localStorage", () => {
        saveAuthData(TEST_USER.email, true);

        renderHook(() => {
            useAuthSync();
        });

        expect(useAuthStore.getState().email).toBe(TEST_USER.email);
    });

    it("восстанавливает авторизацию из sessionStorage", () => {
        saveAuthData(TEST_USER.email, false);

        renderHook(() => {
            useAuthSync();
        });

        expect(useAuthStore.getState().email).toBe(TEST_USER.email);
    });

    it("не восстанавливает неизвестный адрес электронной почты", () => {
        useAuthStore.getState().login(TEST_USER.email, true);
        window.localStorage.setItem(AUTH_STORAGE_KEY, "other@example.com");

        renderHook(() => {
            useAuthSync();
        });

        expect(useAuthStore.getState().email).toBeNull();
    });

    it("синхронизирует авторизацию при изменениях в localStorage", () => {
        renderHook(() => {
            useAuthSync();
        });

        window.localStorage.setItem(AUTH_STORAGE_KEY, TEST_USER.email);

        act(() => {
            window.dispatchEvent(
                new StorageEvent("storage", {
                    key: AUTH_STORAGE_KEY,
                    newValue: TEST_USER.email,
                    storageArea: window.localStorage,
                }),
            );
        });

        expect(useAuthStore.getState().email).toBe(TEST_USER.email);

        window.localStorage.removeItem(AUTH_STORAGE_KEY);

        act(() => {
            window.dispatchEvent(
                new StorageEvent("storage", {
                    key: AUTH_STORAGE_KEY,
                    newValue: null,
                    storageArea: window.localStorage,
                }),
            );
        });

        expect(useAuthStore.getState().email).toBeNull();
    });
});

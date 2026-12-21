/**
 * @vitest-environment jsdom
 */

import "./setup";

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { UserCard } from "../../src/components/UserCard";
import { AUTH_STORAGE_KEY } from "../../src/storage";
import { useAuthStore } from "../../src/store/authStore";

const TEST_EMAIL = "user@example.com";

beforeEach(() => {
    useAuthStore.getState().logout();
});

describe("Компонент UserCard", () => {
    it("отображает приветствие и адрес электронной почты пользователя", () => {
        render(<UserCard email={TEST_EMAIL} />);

        expect(screen.getByRole("heading", { name: "Добро пожаловать!" })).toBeInTheDocument();
        expect(screen.getByText("Вы успешно вошли в аккаунт")).toBeInTheDocument();
        expect(screen.getByText(TEST_EMAIL)).toBeInTheDocument();
    });

    it("переводит фокус на заголовок карточки", () => {
        render(<UserCard email={TEST_EMAIL} />);

        expect(screen.getByRole("heading", { name: "Добро пожаловать!" })).toHaveFocus();
    });

    it("при выходе очищает состояние и сохранённую авторизацию", async () => {
        const user = userEvent.setup();

        useAuthStore.getState().login(TEST_EMAIL, true);

        render(<UserCard email={TEST_EMAIL} />);

        await user.click(screen.getByRole("button", { name: "Выйти" }));

        expect(useAuthStore.getState().email).toBeNull();
        expect(window.localStorage.getItem(AUTH_STORAGE_KEY)).toBeNull();
        expect(window.sessionStorage.getItem(AUTH_STORAGE_KEY)).toBeNull();
    });
});

/**
 * @vitest-environment jsdom
 */

import "./setup";

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { App } from "../../src/App";
import { TEST_USER } from "../../src/auth";
import { loginRequest } from "../../src/services/authService";
import { saveAuthData } from "../../src/storage";
import { useAuthStore } from "../../src/store/authStore";

vi.mock("../../src/components/Fireworks", () => ({
    Fireworks: () => null,
}));

vi.mock("../../src/services/authService", () => ({
    loginRequest: vi.fn(),
}));

const mockedLoginRequest = vi.mocked(loginRequest);

beforeEach(() => {
    useAuthStore.getState().logout();
    mockedLoginRequest.mockReset();
});

describe("Компонент App", () => {
    it("показывает форму входа, если пользователь не авторизован", () => {
        render(<App />);

        expect(screen.getByRole("heading", { name: "Форма авторизации" })).toBeInTheDocument();
        expect(screen.getByRole("form", { name: "Вход" })).toBeInTheDocument();
    });

    it("показывает карточку, если авторизация восстановлена из хранилища", async () => {
        saveAuthData(TEST_USER.email, true);

        render(<App />);

        expect(
            await screen.findByRole("region", { name: "Добро пожаловать!" }),
        ).toBeInTheDocument();
        expect(screen.getByText(TEST_USER.email)).toBeInTheDocument();
    });

    it("после успешного входа показывает карточку, а после выхода — форму", async () => {
        const user = userEvent.setup();

        mockedLoginRequest.mockResolvedValue({ email: TEST_USER.email });

        render(<App />);

        await user.type(screen.getByLabelText(/Логин/), TEST_USER.email);
        await user.type(screen.getByLabelText(/Пароль/), TEST_USER.password);
        await user.click(screen.getByRole("button", { name: "Войти" }));

        expect(
            await screen.findByRole("region", { name: "Добро пожаловать!" }),
        ).toBeInTheDocument();

        expect(mockedLoginRequest).toHaveBeenCalledTimes(1);

        await user.click(screen.getByRole("button", { name: "Выйти" }));

        expect(await screen.findByRole("form", { name: "Вход" })).toBeInTheDocument();
    });
});

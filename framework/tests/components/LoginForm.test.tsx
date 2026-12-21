/**
 * @vitest-environment jsdom
 */

import "./setup";

import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LoginForm } from "../../src/components/LoginForm";
import { loginRequest } from "../../src/services/authService";
import { AUTH_STORAGE_KEY } from "../../src/storage";
import { useAuthStore } from "../../src/store/authStore";

vi.mock("../../src/services/authService", () => ({
    loginRequest: vi.fn(),
}));

const mockedLoginRequest = vi.mocked(loginRequest);

interface TestLoginResponse {
    email: string;
}

const VALID_EMAIL = "user@example.com";
const VALID_PASSWORD = "JavaScript123";

async function enterValidCredentials(user: ReturnType<typeof userEvent.setup>): Promise<void> {
    await user.type(screen.getByLabelText(/Логин/), VALID_EMAIL);
    await user.type(screen.getByLabelText(/Пароль/), VALID_PASSWORD);
}

beforeEach(() => {
    useAuthStore.getState().logout();
    mockedLoginRequest.mockReset();
});

describe("Компонент LoginForm", () => {
    it("отображает поля входа и кнопку отправки", () => {
        render(<LoginForm />);

        expect(screen.getByRole("form", { name: "Вход" })).toBeInTheDocument();
        expect(screen.getByLabelText(/Логин/)).toBeInTheDocument();
        expect(screen.getByLabelText(/Пароль/)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Войти" })).toBeInTheDocument();
    });

    it("показывает ошибки при отправке пустой формы и не вызывает API", async () => {
        const user = userEvent.setup();

        render(<LoginForm />);

        await user.click(screen.getByRole("button", { name: "Войти" }));

        expect(screen.getByText("Введите электронную почту")).toBeInTheDocument();
        expect(screen.getByText("Введите пароль")).toBeInTheDocument();
        expect(screen.getByLabelText(/Логин/)).toHaveFocus();
        expect(mockedLoginRequest).not.toHaveBeenCalled();
    });

    it("показывает ошибку для некорректной электронной почты", async () => {
        const user = userEvent.setup();

        render(<LoginForm />);

        await user.type(screen.getByLabelText(/Логин/), "not-an-email");
        await user.type(screen.getByLabelText(/Пароль/), VALID_PASSWORD);
        await user.click(screen.getByRole("button", { name: "Войти" }));

        expect(
            screen.getByText("Введите электронную почту в формате example@mail.ru"),
        ).toBeInTheDocument();
        expect(mockedLoginRequest).not.toHaveBeenCalled();
    });

    it("показывает ошибку для слишком короткого пароля", async () => {
        const user = userEvent.setup();

        render(<LoginForm />);

        await user.type(screen.getByLabelText(/Логин/), VALID_EMAIL);
        await user.type(screen.getByLabelText(/Пароль/), "short");
        await user.click(screen.getByRole("button", { name: "Войти" }));

        expect(screen.getByText("Пароль должен содержать не менее 8 символов")).toBeInTheDocument();
        expect(mockedLoginRequest).not.toHaveBeenCalled();
    });

    it("выполняет вход и сохраняет сессию по умолчанию", async () => {
        const user = userEvent.setup();

        mockedLoginRequest.mockResolvedValue({ email: VALID_EMAIL });

        render(<LoginForm />);

        await enterValidCredentials(user);
        await user.click(screen.getByRole("button", { name: "Войти" }));

        await waitFor(() => {
            expect(useAuthStore.getState().email).toBe(VALID_EMAIL);
        });

        expect(mockedLoginRequest).toHaveBeenCalledWith(
            VALID_EMAIL,
            VALID_PASSWORD,
            expect.anything(),
        );
        expect(window.sessionStorage.getItem(AUTH_STORAGE_KEY)).toBe(VALID_EMAIL);
        expect(window.localStorage.getItem(AUTH_STORAGE_KEY)).toBeNull();
    });

    it("сохраняет сессию в localStorage при отмеченном чекбоксе", async () => {
        const user = userEvent.setup();

        mockedLoginRequest.mockResolvedValue({ email: VALID_EMAIL });

        render(<LoginForm />);

        await enterValidCredentials(user);
        await user.click(screen.getByRole("checkbox", { name: /Сохранить сессию/ }));
        await user.click(screen.getByRole("button", { name: "Войти" }));

        await waitFor(() => {
            expect(useAuthStore.getState().email).toBe(VALID_EMAIL);
        });

        expect(window.localStorage.getItem(AUTH_STORAGE_KEY)).toBe(VALID_EMAIL);
        expect(window.sessionStorage.getItem(AUTH_STORAGE_KEY)).toBeNull();
    });

    it("показывает загрузку, блокирует элементы и не отправляет повторный запрос", async () => {
        const user = userEvent.setup();
        let resolveRequest: ((response: TestLoginResponse) => void) | undefined;

        mockedLoginRequest.mockImplementation(
            () =>
                new Promise<TestLoginResponse>((resolve) => {
                    resolveRequest = resolve;
                }),
        );

        const { unmount } = render(<LoginForm />);

        await enterValidCredentials(user);
        await user.click(screen.getByRole("button", { name: "Войти" }));

        expect(screen.getByRole("button", { name: "Выполняется вход..." })).toBeDisabled();
        expect(screen.getByLabelText(/Логин/)).toHaveAttribute("readonly");
        expect(screen.getByLabelText(/Пароль/)).toHaveAttribute("readonly");
        expect(screen.getByRole("checkbox", { name: /Сохранить сессию/ })).toBeDisabled();
        expect(screen.getByRole("button", { name: "Показать пароль" })).toBeDisabled();

        fireEvent.submit(screen.getByRole("form", { name: "Вход" }));

        expect(mockedLoginRequest).toHaveBeenCalledTimes(1);

        const requestSignal = mockedLoginRequest.mock.calls[0]?.[2];

        expect(requestSignal).toBeDefined();

        unmount();

        expect(requestSignal?.aborted).toBe(true);

        await act(async () => {
            resolveRequest?.({ email: VALID_EMAIL });
            await Promise.resolve();
        });
    });

    it("показывает сообщение о неверных данных авторизации", async () => {
        const user = userEvent.setup();

        mockedLoginRequest.mockRejectedValue(new Error("Неверная электронная почта или пароль"));

        render(<LoginForm />);

        await enterValidCredentials(user);
        await user.click(screen.getByRole("button", { name: "Войти" }));

        expect(
            await screen.findByText("Неверная электронная почта или пароль"),
        ).toBeInTheDocument();
        expect(useAuthStore.getState().email).toBeNull();
    });

    it("показывает сообщение, если не удалось подключиться к серверу", async () => {
        const user = userEvent.setup();

        mockedLoginRequest.mockRejectedValue(new TypeError("Failed to fetch"));

        render(<LoginForm />);

        await enterValidCredentials(user);
        await user.click(screen.getByRole("button", { name: "Войти" }));

        expect(await screen.findByText("Не удалось подключиться к серверу")).toBeInTheDocument();
    });

    it("показывает сообщение об ошибке сервера", async () => {
        const user = userEvent.setup();

        mockedLoginRequest.mockRejectedValue(new Error("Ошибка сервера. Попробуйте позже"));

        render(<LoginForm />);

        await enterValidCredentials(user);
        await user.click(screen.getByRole("button", { name: "Войти" }));

        expect(await screen.findByText("Ошибка сервера. Попробуйте позже")).toBeInTheDocument();
    });
});

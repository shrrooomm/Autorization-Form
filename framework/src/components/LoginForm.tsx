import { useEffect, useRef, useState } from "react";
import type { SubmitEvent } from "react";

import { Button } from "./Button";
import { Checkbox } from "./Checkbox";
import { FormField } from "./FormField";
import { PasswordField } from "./PasswordField";
import { SocialButton } from "./SocialButton";

import { validateEmail, validatePassword } from "../validation";
import { loginRequest } from "../services/authService";
import { useAuthStore } from "../store/authStore";

interface LoginFormProps {
    focusEmail?: boolean;
}

export function LoginForm({ focusEmail = false }: LoginFormProps) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [remember, setRemember] = useState(false);

    const [emailError, setEmailError] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [authError, setAuthError] = useState("");

    const [isLoading, setIsLoading] = useState(false);

    const emailRef = useRef<HTMLInputElement>(null);
    const passwordRef = useRef<HTMLInputElement>(null);

    const requestRef = useRef<AbortController | null>(null);

    const login = useAuthStore((state) => state.login);

    useEffect(() => {
        return () => {
            requestRef.current?.abort();
        };
    }, []);

    function getEmailError(value: string): string {
        return validateEmail(value.trim(), emailRef.current?.validity.typeMismatch ?? false);
    }

    function getPasswordError(value: string): string {
        return validatePassword(value, passwordRef.current?.minLength ?? 8);
    }

    function handleEmailChange(value: string): void {
        setEmail(value);
        setAuthError("");

        if (emailError) {
            setEmailError(getEmailError(value));
        }
    }

    function handlePasswordChange(value: string): void {
        setPassword(value);
        setAuthError("");

        if (passwordError) {
            setPasswordError(getPasswordError(value));
        }
    }

    async function submitLogin(normalizedEmail: string): Promise<void> {
        const controller = new AbortController();

        requestRef.current = controller;

        setIsLoading(true);

        try {
            const user = await loginRequest(normalizedEmail, password, controller.signal);

            if (!controller.signal.aborted) {
                login(user.email, remember);
            }
        } catch (error) {
            if (controller.signal.aborted) {
                return;
            }

            if (error instanceof TypeError) {
                setAuthError("Не удалось подключиться к серверу");
            } else if (error instanceof Error) {
                setAuthError(error.message);
            } else {
                setAuthError("Произошла неизвестная ошибка");
            }
        } finally {
            if (!controller.signal.aborted) {
                setIsLoading(false);
                requestRef.current = null;
            }
        }
    }

    function handleLogin(event: SubmitEvent<HTMLFormElement>): void {
        event.preventDefault();

        if (requestRef.current !== null) {
            return;
        }

        setAuthError("");

        const currentEmailError = getEmailError(email);
        const currentPasswordError = getPasswordError(password);

        setEmailError(currentEmailError);
        setPasswordError(currentPasswordError);

        if (currentEmailError || currentPasswordError) {
            if (currentEmailError) {
                emailRef.current?.focus();
            } else {
                passwordRef.current?.focus();
            }

            return;
        }

        void submitLogin(email.trim());
    }

    return (
        <form
            id="login-form"
            method="post"
            aria-labelledby="login-title"
            noValidate
            onSubmit={handleLogin}
        >
            <h2 id="login-title">Вход</h2>

            <FormField id="email" label="Логин (email):" error={emailError} required>
                <input
                    ref={emailRef}
                    type="email"
                    id="email"
                    name="email"
                    placeholder="example@gmail.com"
                    autoComplete="username"
                    autoFocus={focusEmail}
                    required
                    readOnly={isLoading}
                    value={email}
                    aria-invalid={emailError ? true : undefined}
                    aria-describedby={emailError ? "email-error" : undefined}
                    onChange={(event) => {
                        handleEmailChange(event.currentTarget.value);
                    }}
                    onBlur={() => {
                        setEmailError(getEmailError(email));
                    }}
                />
            </FormField>

            <PasswordField
                value={password}
                error={passwordError}
                inputRef={passwordRef}
                readOnly={isLoading}
                onChange={handlePasswordChange}
                onBlur={() => {
                    setPasswordError(getPasswordError(password));
                }}
            />

            <p className="auth-error" id="auth-error" role="alert">
                {authError}
            </p>

            <Button
                type="submit"
                className="login-button"
                isLoading={isLoading}
                loadingText="Выполняется вход..."
            >
                Войти
            </Button>

            <Checkbox
                id="remember"
                name="remember"
                label="Сохранить сессию"
                checked={remember}
                disabled={isLoading}
                onChange={(event) => {
                    setRemember(event.currentTarget.checked);
                }}
            />

            <p className="divider">или</p>

            <div className="social-buttons">
                <SocialButton provider="google" />
                <SocialButton provider="github" />
                <SocialButton provider="apple" />
            </div>
        </form>
    );
}

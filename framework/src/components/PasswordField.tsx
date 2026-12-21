import { useEffect, useState } from "react";
import type { KeyboardEvent, Ref } from "react";

import { FormField } from "./FormField";

interface PasswordFieldProps {
    value: string;
    error: string;
    inputRef: Ref<HTMLInputElement>;
    readOnly?: boolean;
    onChange: (value: string) => void;
    onBlur: () => void;
}

export function PasswordField({
    value,
    error,
    inputRef,
    readOnly = false,
    onChange,
    onBlur,
}: PasswordFieldProps) {
    const [isVisible, setIsVisible] = useState(false);
    const [capsLockEnabled, setCapsLockEnabled] = useState(false);

    useEffect(() => {
        function handleWindowBlur(): void {
            setCapsLockEnabled(false);
        }

        window.addEventListener("blur", handleWindowBlur);

        return () => {
            window.removeEventListener("blur", handleWindowBlur);
        };
    }, []);

    function handleCapsLock(event: KeyboardEvent<HTMLInputElement>): void {
        setCapsLockEnabled(event.getModifierState("CapsLock"));
    }

    return (
        <FormField
            id="password"
            label="Пароль:"
            error={error}
            required
            hint={
                <p className="caps-lock-warning" id="caps-lock-warning" role="status">
                    {capsLockEnabled ? "Включён Caps Lock" : ""}
                </p>
            }
        >
            <div
                className="password-wrapper"
                onBlur={(event) => {
                    setCapsLockEnabled(false);

                    if (!event.currentTarget.contains(event.relatedTarget)) {
                        onBlur();
                    }
                }}
            >
                <input
                    ref={inputRef}
                    type={isVisible ? "text" : "password"}
                    id="password"
                    name="password"
                    placeholder="Не менее 8 символов"
                    autoComplete="current-password"
                    minLength={8}
                    required
                    readOnly={readOnly}
                    value={value}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? "password-error" : undefined}
                    onChange={(event) => {
                        onChange(event.currentTarget.value);
                    }}
                    onKeyDown={handleCapsLock}
                    onKeyUp={handleCapsLock}
                />

                <button
                    type="button"
                    className="toggle-password"
                    id="toggle-password"
                    disabled={readOnly}
                    aria-label={isVisible ? "Скрыть пароль" : "Показать пароль"}
                    aria-controls="password"
                    onClick={() => {
                        setIsVisible((previous) => !previous);
                    }}
                />
            </div>
        </FormField>
    );
}

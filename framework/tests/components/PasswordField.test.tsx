/**
 * @vitest-environment jsdom
 */

import "./setup";

import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { PasswordField } from "../../src/components/PasswordField";

type PasswordFieldTestProps = Parameters<typeof PasswordField>[0];

function renderPasswordField(props: Partial<PasswordFieldTestProps> = {}) {
    const defaultProps: PasswordFieldTestProps = {
        value: "",
        error: "",
        inputRef: createRef<HTMLInputElement>(),
        onChange: vi.fn<(value: string) => void>(),
        onBlur: vi.fn<() => void>(),
    };

    const completeProps = { ...defaultProps, ...props };

    return {
        ...render(<PasswordField {...completeProps} />),
        props: completeProps,
    };
}

function createCapsLockEvent(type: "keydown" | "keyup", enabled: boolean): KeyboardEvent {
    const event = new KeyboardEvent(type, {
        key: "a",
        bubbles: true,
    });

    Object.defineProperty(event, "getModifierState", {
        value: (key: string) => key === "CapsLock" && enabled,
    });

    return event;
}

describe("Компонент PasswordField", () => {
    it("отображает обязательное поле пароля", () => {
        renderPasswordField();

        const input = screen.getByLabelText(/Пароль/);

        expect(input).toHaveAttribute("type", "password");
        expect(input).toBeRequired();
        expect(input).toHaveAttribute("minlength", "8");
    });

    it("показывает и скрывает пароль по нажатию на кнопку", async () => {
        const user = userEvent.setup();

        renderPasswordField();

        const input = screen.getByLabelText(/Пароль/);

        await user.click(screen.getByRole("button", { name: "Показать пароль" }));

        expect(input).toHaveAttribute("type", "text");
        expect(screen.getByRole("button", { name: "Скрыть пароль" })).toHaveAttribute(
            "aria-controls",
            "password",
        );

        await user.click(screen.getByRole("button", { name: "Скрыть пароль" }));

        expect(input).toHaveAttribute("type", "password");
    });

    it("передаёт новое значение в обработчик изменения", () => {
        const { props } = renderPasswordField();
        const input = screen.getByLabelText(/Пароль/);
        const newValue = "JavaScript123";

        fireEvent.change(input, { target: { value: newValue } });

        expect(props.onChange).toHaveBeenCalledWith(newValue);
    });

    it("связывает ошибку валидации с полем пароля", () => {
        const error = "Пароль должен содержать не менее 8 символов";

        renderPasswordField({ error });

        const input = screen.getByLabelText(/Пароль/);

        expect(input).toHaveAttribute("aria-invalid", "true");
        expect(input).toHaveAttribute("aria-describedby", "password-error");
        expect(screen.getByText(error)).toHaveAttribute("id", "password-error");
    });

    it("не запускает проверку при переходе фокуса на кнопку показа пароля", () => {
        const { props } = renderPasswordField();
        const input = screen.getByLabelText(/Пароль/);
        const toggleButton = screen.getByRole("button", { name: "Показать пароль" });

        fireEvent(input, createCapsLockEvent("keydown", true));
        fireEvent.blur(input, { relatedTarget: toggleButton });

        expect(props.onBlur).not.toHaveBeenCalled();
        expect(screen.getByRole("status")).toBeEmptyDOMElement();
    });

    it("запускает проверку, когда фокус покидает поле пароля", () => {
        const { props } = renderPasswordField();
        const input = screen.getByLabelText(/Пароль/);

        fireEvent.blur(input, { relatedTarget: document.body });

        expect(props.onBlur).toHaveBeenCalledTimes(1);
    });

    it("при блокировке отключает кнопку показа пароля", async () => {
        const user = userEvent.setup();

        renderPasswordField({ readOnly: true });

        const input = screen.getByLabelText(/Пароль/);
        const toggleButton = screen.getByRole("button", { name: "Показать пароль" });

        expect(input).toHaveAttribute("readonly");
        expect(toggleButton).toBeDisabled();

        await user.click(toggleButton);

        expect(input).toHaveAttribute("type", "password");
    });

    it("показывает предупреждение при включённом Caps Lock и скрывает при выключенном", () => {
        renderPasswordField();

        const input = screen.getByLabelText(/Пароль/);

        fireEvent(input, createCapsLockEvent("keydown", true));

        expect(screen.getByRole("status")).toHaveTextContent("Включён Caps Lock");

        fireEvent(input, createCapsLockEvent("keyup", false));

        expect(screen.getByRole("status")).toBeEmptyDOMElement();
    });

    it("сбрасывает предупреждение Caps Lock при потере фокуса окна", () => {
        renderPasswordField();

        const input = screen.getByLabelText(/Пароль/);

        fireEvent(input, createCapsLockEvent("keydown", true));

        expect(screen.getByRole("status")).toHaveTextContent("Включён Caps Lock");

        fireEvent(window, new Event("blur"));

        expect(screen.getByRole("status")).toBeEmptyDOMElement();
    });
});

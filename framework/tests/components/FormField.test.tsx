/**
 * @vitest-environment jsdom
 */

import "./setup";

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FormField } from "../../src/components/FormField";

describe("Компонент FormField", () => {
    it("связывает подпись с полем ввода", () => {
        render(
            <FormField id="email" label="Электронная почта:" error="">
                <input id="email" type="email" />
            </FormField>,
        );

        expect(screen.getByRole("textbox", { name: "Электронная почта:" })).toBeInTheDocument();
    });

    it("отображает переданное дочернее содержимое", () => {
        render(
            <FormField id="custom" label="Дополнительные данные" error="">
                <span>Содержимое поля</span>
            </FormField>,
        );

        expect(screen.getByText("Содержимое поля")).toBeInTheDocument();
    });

    it("отображает текст ошибки с ожидаемым идентификатором", () => {
        const error = "Введите электронную почту";

        render(
            <FormField id="email" label="Электронная почта:" error={error}>
                <input id="email" type="email" />
            </FormField>,
        );

        expect(screen.getByText(error)).toHaveAttribute("id", "email-error");
    });

    it("сохраняет элемент ошибки, если текст ошибки пустой", () => {
        render(
            <FormField id="email" label="Электронная почта:" error="">
                <input id="email" type="email" />
            </FormField>,
        );

        const errorMessage = document.getElementById("email-error");

        expect(errorMessage).toBeInTheDocument();
        expect(errorMessage).toBeEmptyDOMElement();
    });

    it("показывает пометку обязательного поля, скрытую от скринридеров", () => {
        render(
            <FormField id="password" label="Пароль:" error="" required>
                <input id="password" type="password" required />
            </FormField>,
        );

        expect(screen.getByText("обязательное поле")).toHaveAttribute("aria-hidden", "true");
        expect(screen.getByLabelText(/Пароль/)).toBeRequired();
    });

    it("не показывает пометку, если поле необязательное", () => {
        render(
            <FormField id="email" label="Электронная почта:" error="">
                <input id="email" type="email" />
            </FormField>,
        );

        expect(screen.queryByText("обязательное поле")).not.toBeInTheDocument();
    });

    it("отображает подсказку", () => {
        render(
            <FormField
                id="password"
                label="Пароль:"
                error=""
                hint={<p role="note">Не менее 8 символов</p>}
            >
                <input id="password" type="password" />
            </FormField>,
        );

        expect(screen.getByRole("note")).toHaveTextContent("Не менее 8 символов");
    });
});

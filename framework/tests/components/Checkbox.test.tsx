/**
 * @vitest-environment jsdom
 */

import "./setup";

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Checkbox } from "../../src/components/Checkbox";

describe("Компонент Checkbox", () => {
    it("отображает чекбокс с переданной подписью", () => {
        render(<Checkbox id="remember" label="Сохранить сессию" />);

        expect(screen.getByRole("checkbox", { name: "Сохранить сессию" })).toBeInTheDocument();
    });

    it("связывает подпись с полем через идентификатор", () => {
        render(<Checkbox id="remember" label="Сохранить сессию" />);

        const checkbox = screen.getByLabelText("Сохранить сессию");

        expect(checkbox).toHaveAttribute("id", "remember");
    });

    it("по умолчанию не отмечен", () => {
        render(<Checkbox id="remember" label="Сохранить сессию" />);

        expect(screen.getByRole("checkbox")).not.toBeChecked();
    });

    it("поддерживает начальное отмеченное состояние", () => {
        render(<Checkbox id="remember" label="Сохранить сессию" defaultChecked />);

        expect(screen.getByRole("checkbox")).toBeChecked();
    });

    it("переключает состояние при нажатии", async () => {
        const user = userEvent.setup();

        render(<Checkbox id="remember" label="Сохранить сессию" />);

        const checkbox = screen.getByRole("checkbox");

        await user.click(checkbox);

        expect(checkbox).toBeChecked();

        await user.click(checkbox);

        expect(checkbox).not.toBeChecked();
    });

    it("переключает состояние при нажатии на подпись", async () => {
        const user = userEvent.setup();

        render(<Checkbox id="remember" label="Сохранить сессию" />);

        await user.click(screen.getByText("Сохранить сессию"));

        expect(screen.getByRole("checkbox")).toBeChecked();
    });

    it("вызывает обработчик изменения состояния", async () => {
        const user = userEvent.setup();
        const handleChange = vi.fn();

        render(<Checkbox id="remember" label="Сохранить сессию" onChange={handleChange} />);

        await user.click(screen.getByRole("checkbox"));

        expect(handleChange).toHaveBeenCalledTimes(1);
    });

    it("не изменяет состояние при блокировке", async () => {
        const user = userEvent.setup();
        const handleChange = vi.fn();

        render(
            <Checkbox id="remember" label="Сохранить сессию" disabled onChange={handleChange} />,
        );

        const checkbox = screen.getByRole("checkbox");

        expect(checkbox).toBeDisabled();

        await user.click(checkbox);

        expect(checkbox).not.toBeChecked();
        expect(handleChange).not.toHaveBeenCalled();
    });

    it("поддерживает управление с клавиатуры", async () => {
        const user = userEvent.setup();

        render(<Checkbox id="remember" label="Сохранить сессию" />);

        const checkbox = screen.getByRole("checkbox");

        await user.tab();

        expect(checkbox).toHaveFocus();

        await user.keyboard("[Space]");

        expect(checkbox).toBeChecked();
    });
});

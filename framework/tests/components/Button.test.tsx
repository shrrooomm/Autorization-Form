/**
 * @vitest-environment jsdom
 */

import "./setup";

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Button } from "../../src/components/Button";

describe("Компонент Button", () => {
    it("отображает переданный текст кнопки", () => {
        render(<Button>Войти</Button>);

        expect(screen.getByRole("button", { name: "Войти" })).toBeInTheDocument();
    });

    it("по умолчанию имеет тип button", () => {
        render(<Button>Войти</Button>);

        expect(screen.getByRole("button")).toHaveAttribute("type", "button");
    });

    it("поддерживает тип submit", () => {
        render(<Button type="submit">Войти</Button>);

        expect(screen.getByRole("button")).toHaveAttribute("type", "submit");
    });

    it("вызывает обработчик при нажатии", async () => {
        const user = userEvent.setup();
        const handleClick = vi.fn();

        render(<Button onClick={handleClick}>Войти</Button>);

        await user.click(screen.getByRole("button"));

        expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it("не вызывает обработчик при нажатии на заблокированную кнопку", async () => {
        const user = userEvent.setup();
        const handleClick = vi.fn();

        render(
            <Button disabled onClick={handleClick}>
                Войти
            </Button>,
        );

        const button = screen.getByRole("button");

        expect(button).toBeDisabled();

        await user.click(button);

        expect(handleClick).not.toHaveBeenCalled();
    });

    it("отображает стандартный текст во время загрузки", () => {
        render(<Button isLoading>Войти</Button>);

        const button = screen.getByRole("button");

        expect(button).toHaveTextContent("Загрузка...");
        expect(button).toBeDisabled();
        expect(button).toHaveAttribute("aria-busy", "true");
    });

    it("отображает пользовательский текст загрузки", () => {
        render(
            <Button isLoading loadingText="Выполняется вход...">
                Войти
            </Button>,
        );

        expect(screen.getByRole("button")).toHaveTextContent("Выполняется вход...");
    });

    it("не позволяет повторно нажать кнопку во время загрузки", async () => {
        const user = userEvent.setup();
        const handleClick = vi.fn();

        render(
            <Button isLoading onClick={handleClick}>
                Войти
            </Button>,
        );

        await user.click(screen.getByRole("button"));

        expect(handleClick).not.toHaveBeenCalled();
    });

    it("восстанавливает исходное состояние после завершения загрузки", () => {
        const { rerender } = render(<Button isLoading>Войти</Button>);

        const button = screen.getByRole("button");

        expect(button).toBeDisabled();

        rerender(<Button isLoading={false}>Войти</Button>);

        expect(button).toBeEnabled();
        expect(button).toHaveTextContent("Войти");
        expect(button).toHaveAttribute("aria-busy", "false");
    });
});

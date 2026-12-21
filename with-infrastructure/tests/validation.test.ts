import { describe, expect, it } from "vitest";
import { validateEmail, validatePassword } from "../src/validation";

describe("validateEmail", () => {
    it("Возвращает ошибку при пустой электронной почте", () => {
        expect(validateEmail("")).toBe("Введите электронную почту");
    });

    it.each([
        "incorrect-email",
        "user@gmail",
        "@gmail.com",
        "user@.com",
        "user@@gmail.com",
        "user name@gmail.com",
    ])("Возвращает ошибку при некорректном адресе: %s", (email) => {
        expect(validateEmail(email)).toBe("Введите электронную почту в формате example@mail.ru");
    });

    it.each(["user@gmail.com", "user.name@mail.ru", "user+test@example.com"])(
        "Принимает корректный адрес: %s",
        (email) => {
            expect(validateEmail(email)).toBe("");
        },
    );

    it("Возвращает ошибку при обнаружении несоответствия браузером", () => {
        expect(validateEmail("user@example.com", true)).toBe(
            "Введите электронную почту в формате example@mail.ru",
        );
    });
});

describe("validatePassword", () => {
    it("Возвращает ошибку при пустом пароле", () => {
        expect(validatePassword("", 8)).toBe("Введите пароль");
    });

    it.each(["1", "12345", "1234567"])(
        "Возвращает ошибку при слишком коротком пароле: %s",
        (password) => {
            expect(validatePassword(password, 8)).toBe(
                "Пароль должен содержать не менее 8 символов",
            );
        },
    );

    it("Принимает пароль длиной ровно 8 символов", () => {
        expect(validatePassword("12345678", 8)).toBe("");
    });

    it("Принимает пароль длиной более 8 символов", () => {
        expect(validatePassword("JavaScript123", 8)).toBe("");
    });

    it("Учитывает переданную минимальную длину пароля", () => {
        expect(validatePassword("12345678", 10)).toBe(
            "Пароль должен содержать не менее 10 символов",
        );
    });
});

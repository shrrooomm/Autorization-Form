import { describe, expect, it } from "vitest";
import { checkCredentials, TEST_USER } from "../src/auth";

describe("checkCredentials", () => {
    it("Разрешает вход при правильном логине и пароле", () => {
        expect(checkCredentials(TEST_USER.email, TEST_USER.password)).toBe(true);
    });

    it("Отклоняет вход при неправильном логине", () => {
        expect(checkCredentials("wrong@example.com", TEST_USER.password)).toBe(false);
    });

    it("Отклоняет вход при неправильном пароле", () => {
        expect(checkCredentials(TEST_USER.email, "WrongPassword123")).toBe(false);
    });

    it("Отклоняет вход при неправильном логине и пароле", () => {
        expect(checkCredentials("wrong@example.com", "WrongPassword123")).toBe(false);
    });

    it("Отклоняет вход при пустых данных", () => {
        expect(checkCredentials("", "")).toBe(false);
    });

    it("Учитывает регистр символов пароля", () => {
        expect(checkCredentials(TEST_USER.email, TEST_USER.password.toLowerCase())).toBe(false);
    });

    it("Отклоняет пароль с дополнительными пробелами", () => {
        expect(checkCredentials(TEST_USER.email, ` ${TEST_USER.password} `)).toBe(false);
    });
});

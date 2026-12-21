export const validateEmail = (email: string, typeMismatch = false): string => {
    if (!email) {
        return "Введите электронную почту";
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (typeMismatch || !emailPattern.test(email)) {
        return "Введите электронную почту в формате example@mail.ru";
    }

    return "";
};

export const validatePassword = (password: string, minLength: number): string => {
    if (!password) {
        return "Введите пароль";
    }

    if (password.length < minLength) {
        return `Пароль должен содержать не менее ${minLength} символов`;
    }

    return "";
};

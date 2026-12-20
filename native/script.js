const loginForm = document.getElementById("login-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const rememberCheckbox = document.getElementById("remember");

const emailError = document.getElementById("email-error");
const passwordError = document.getElementById("password-error");

loginForm.noValidate = true;

const validateEmail = (email) => {
    if (!email) {
        return "Введите электронную почту";
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
        return "Введите электронную почту в формате example@mail.ru";
    }

    return "";
};

const validatePassword = (password, minLength) => {
    if (!password) {
        return "Введите пароль";
    }

    if (password.length < minLength) {
        return `Пароль должен содержать не менее ${minLength} символов`;
    }

    return "";
};

const showError = (input, errorElement, message) => {
    errorElement.textContent = message;

    if (message) {
        input.setAttribute("aria-invalid", "true");
        input.setAttribute("aria-describedby", errorElement.id);
    } else {
        input.removeAttribute("aria-invalid");
        input.removeAttribute("aria-describedby");
    }
};

const validateEmailField = () => {
    const email = emailInput.value.trim();
    const message = validateEmail(email, emailInput.validity.typeMismatch);

    showError(emailInput, emailError, message);

    return !message;
};

const validatePasswordField = () => {
    const password = passwordInput.value;
    const message = validatePassword(password, passwordInput.minLength);

    showError(passwordInput, passwordError, message);

    return !message;
};

function handleLogin(event) {
    event.preventDefault();
    const isEmailValid = validateEmailField();
    const isPasswordValid = validatePasswordField();

    if (!isEmailValid || !isPasswordValid) {
        if (!isEmailValid) {
            emailInput.focus();
        } else {
            passwordInput.focus();
        }

        return;
    }
    const remember = rememberCheckbox.checked;
    console.log("Валидация успешно пройдена");
    console.log("Сохранить сессию:", remember);
}

emailInput.addEventListener("blur", validateEmailField);
passwordInput.addEventListener("blur", validatePasswordField);

emailInput.addEventListener("input", () => {
    if (emailInput.hasAttribute("aria-invalid")) {
        validateEmailField();
    }
});

passwordInput.addEventListener("input", () => {
    if (passwordInput.hasAttribute("aria-invalid")) {
        validatePasswordField();
    }
});

loginForm.addEventListener("submit", handleLogin);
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

function handleLogin(event) {
    event.preventDefault();
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const remember = rememberCheckbox.checked;

    const emailMessage = validateEmail(email);
    const passwordMessage = validatePassword(password, passwordInput.minLength);

    showError(emailInput, emailError, emailMessage);
    showError(passwordInput, passwordError, passwordMessage);

    if (emailMessage || passwordMessage) {
        if (emailMessage) {
            emailInput.focus();
        } else {
            passwordInput.focus();
        }

        return;
    }
    console.log("Валидация успешно пройдена");
    console.log("Сохранить сессию:", remember);
}

loginForm.addEventListener("submit", handleLogin);

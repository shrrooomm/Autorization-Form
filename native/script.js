const loginForm = document.getElementById("login-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const rememberCheckbox = document.getElementById("remember");

const emailError = document.getElementById("email-error");
const passwordError = document.getElementById("password-error");

function handleLogin(event) {
    event.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const remember = rememberCheckbox.checked;

    console.log("Попытка входа");
    console.log("Email заполнен:", email.length > 0);
    console.log("Длина пароля:", password.length);
    console.log("Сохранить сессию:", remember);
}

loginForm.addEventListener("submit", handleLogin);

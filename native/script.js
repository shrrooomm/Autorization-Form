const loginForm = document.getElementById("login-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const rememberCheckbox = document.getElementById("remember");

const togglePasswordButton = document.getElementById("toggle-password");
const capsLockWarning = document.getElementById("caps-lock-warning");

const emailError = document.getElementById("email-error");
const passwordError = document.getElementById("password-error");

const authError = document.getElementById("auth-error");

const userCard = document.getElementById("user-card");
const userTitle = document.getElementById("user-title");
const userEmail = document.getElementById("user-email");
const logoutButton = document.getElementById("logout-button");

const fireworks = document.getElementById("fireworks");

const TEST_USER = {
    email: "volkov@gmail.com",
    password: "JavaScript123",
};

const AUTH_STORAGE_KEY = "authEmail";

const FIREWORK_COLORS = [
    "#FF1744",
    "#FF9100",
    "#FFEA00",
    "#00E676",
    "#00B0FF",
    "#651FFF",
    "#D500F9",
    "#FF4081",
];

const FIREWORK_INTERVAL = 5000;
const PARTICLE_COUNT = 40;

const fireworksMedia = window.matchMedia(
    "(min-width: 800px) and (prefers-reduced-motion: no-preference) and (forced-colors: none)"
);

loginForm.noValidate = true;

const validateEmail = (email, typeMismatch = false) => {
    if (!email) {
        return "Введите электронную почту";
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (typeMismatch || !emailPattern.test(email)) {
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

const checkCredentials = (email, password) => {
    return email === TEST_USER.email && password === TEST_USER.password;
};

function clearAuthData() {
    try {
        localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch (error) {
        console.warn("Не удалось очистить localStorage:", error);
    }

    try {
        sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } catch (error) {
        console.warn("Не удалось очистить sessionStorage:", error);
    }
}

function saveAuthData(email, remember) {
    clearAuthData();

    try {
        const storage = remember ? localStorage : sessionStorage;

        storage.setItem(AUTH_STORAGE_KEY, email);
    } catch (error) {
        console.warn("Не удалось сохранить состояние входа:", error);
    }
}

function restoreAuthData() {
    let savedEmail = null;

    try {
        savedEmail = localStorage.getItem(AUTH_STORAGE_KEY);
    } catch (error) {
        console.warn("Не удалось прочитать localStorage:", error);
    }

    if (savedEmail === null) {
        try {
            savedEmail = sessionStorage.getItem(AUTH_STORAGE_KEY);
        } catch (error) {
            console.warn("Не удалось прочитать sessionStorage:", error);
        }
    }

    if (savedEmail === TEST_USER.email) {
        showUserCard(savedEmail);
    }
}

const setPasswordVisibility = (isVisible) => {
    passwordInput.type = isVisible ? "text" : "password";

    togglePasswordButton.setAttribute(
        "aria-label",
        isVisible ? "Скрыть пароль" : "Показать пароль"
    );
};

function handlePasswordToggle() {
    const isHidden = passwordInput.type === "password";

    setPasswordVisibility(isHidden);
}

const setCapsLockWarning = (isEnabled) => {
    const message = isEnabled ? "Включён Caps Lock" : "";

    if (capsLockWarning.textContent !== message) {
        capsLockWarning.textContent = message;
    }
};

function handleCapsLock(event) {
    const isCapsLockEnabled = event.getModifierState("CapsLock");

    setCapsLockWarning(isCapsLockEnabled);
}

function showUserCard(email) {
    userEmail.textContent = email;

    setPasswordVisibility(false);
    setCapsLockWarning(false);

    loginForm.hidden = true;
    userCard.hidden = false;

    loginForm.reset();
    userTitle.focus();
}

function showLoginForm() {
    userCard.hidden = true;
    loginForm.hidden = false;

    userEmail.textContent = "";
    authError.textContent = "";

    loginForm.reset();

    setPasswordVisibility(false);
    setCapsLockWarning(false);

    showError(emailInput, emailError, "");
    showError(passwordInput, passwordError, "");

    emailInput.focus();
}

function handleLogout() {
    clearAuthData();
    showLoginForm();
}

function handleStorageChange(event) {
    if (event.key !== AUTH_STORAGE_KEY && event.key !== null) {
        return;
    }

    let savedEmail;

    try {
        if (event.storageArea !== localStorage) {
            return;
        }

        savedEmail =
            localStorage.getItem(AUTH_STORAGE_KEY) ??
            sessionStorage.getItem(AUTH_STORAGE_KEY);
    } catch (error) {
        console.warn("Не удалось синхронизировать состояние входа:", error);
        return;
    }

    if (savedEmail === TEST_USER.email) {
        if (userCard.hidden) {
            showUserCard(savedEmail);
        }
    } else if (loginForm.hidden) {
        showLoginForm();
    }
}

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
    authError.textContent = "";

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

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!checkCredentials(email, password)) {
        authError.textContent = "Неверная электронная почта или пароль";
        return;
    }
    saveAuthData(email, rememberCheckbox.checked);
    showUserCard(email);
}

const getRandomNumber = (min, max) => {
    return Math.random() * (max - min) + min;
};

function createFirework(x, y) {
    for (let i = 0; i < PARTICLE_COUNT; i++) {
        const particle = document.createElement("div");

        particle.classList.add("firework-particle");

        const size = getRandomNumber(4, 8);
        const angle = getRandomNumber(0, Math.PI * 2);
        const distance = getRandomNumber(40, 95);
        const duration = getRandomNumber(800, 1500);

        const colorIndex = Math.floor(Math.random() * FIREWORK_COLORS.length);
        const color = FIREWORK_COLORS[colorIndex];

        const offsetX = Math.cos(angle) * distance;
        const offsetY = Math.sin(angle) * distance;

        particle.style.left = `${x - size / 2}px`;
        particle.style.top = `${y - size / 2}px`;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.backgroundColor = color;
        particle.style.boxShadow = `0 0 6px ${color}`;

        fireworks.append(particle);

        const animation = particle.animate(
            [
                {
                    transform: "translate(0, 0) scale(0.5)",
                    opacity: 1,
                },
                {
                    transform: `translate(${offsetX}px, ${offsetY}px) scale(1)`,
                    opacity: 1,
                    offset: 0.6,
                },
                {
                    transform: `translate(${offsetX}px, ${offsetY + 30}px) scale(0)`,
                    opacity: 0,
                },
            ],
            {
                duration,
                easing: "ease-out",
            }
        );

        animation.onfinish = () => {
            particle.remove();
        };
    }
}

function launchFireworks() {
    if (!fireworksMedia.matches || document.hidden) {
        return;
    }

    const width = fireworks.clientWidth;
    const height = fireworks.clientHeight;

    const activeCard = loginForm.hidden ? userCard : loginForm;
    const cardWidth = activeCard.offsetWidth;

    const sideSpace = (width - cardWidth) / 2;

    const leftX = sideSpace / 2;
    const rightX = width - sideSpace / 2;

    const leftY = height * getRandomNumber(0.35, 0.65);
    const rightY = height * getRandomNumber(0.35, 0.65);

    createFirework(leftX, leftY);
    createFirework(rightX, rightY);
}

emailInput.addEventListener("blur", validateEmailField);
passwordInput.addEventListener("blur", (event) => {
    setCapsLockWarning(false);

    if (event.relatedTarget !== togglePasswordButton) {
        validatePasswordField();
    }
});

emailInput.addEventListener("input", () => {
    authError.textContent = "";

    if (emailInput.hasAttribute("aria-invalid")) {
        validateEmailField();
    }
});

passwordInput.addEventListener("input", () => {
    authError.textContent = "";

    if (passwordInput.hasAttribute("aria-invalid")) {
        validatePasswordField();
    }
});

loginForm.addEventListener("submit", handleLogin);

logoutButton.addEventListener("click", handleLogout);

togglePasswordButton.addEventListener("click", handlePasswordToggle);

passwordInput.addEventListener("keydown", handleCapsLock);
passwordInput.addEventListener("keyup", handleCapsLock);

togglePasswordButton.addEventListener("blur", (event) => {
    if (event.relatedTarget !== passwordInput) {
        validatePasswordField();
    }
});

window.addEventListener("blur", () => {
    setCapsLockWarning(false);
});

window.addEventListener("storage", handleStorageChange);

restoreAuthData();

launchFireworks();

setInterval(launchFireworks, FIREWORK_INTERVAL);
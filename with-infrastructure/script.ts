function getRequiredElement<T extends HTMLElement>(
    id: string,
    elementType: new () => T
): T {
    const element = document.getElementById(id);

    if (!(element instanceof elementType)) {
        throw new Error(`Элемент с id="${id}" не найден или имеет неверный тип`);
    }

    return element;
}

const loginForm = getRequiredElement("login-form", HTMLFormElement);
const emailInput = getRequiredElement("email", HTMLInputElement);
const passwordInput = getRequiredElement("password", HTMLInputElement);
const rememberCheckbox = getRequiredElement("remember", HTMLInputElement);

const togglePasswordButton = getRequiredElement("toggle-password", HTMLButtonElement);
const capsLockWarning = getRequiredElement("caps-lock-warning", HTMLParagraphElement);

const emailError = getRequiredElement("email-error", HTMLParagraphElement);
const passwordError = getRequiredElement("password-error", HTMLParagraphElement);

const authError = getRequiredElement("auth-error", HTMLParagraphElement);

const userCard = getRequiredElement("user-card", HTMLElement);
const userTitle = getRequiredElement("user-title", HTMLHeadingElement);
const userEmail = getRequiredElement("user-email", HTMLParagraphElement);
const logoutButton = getRequiredElement("logout-button", HTMLButtonElement);

const fireworks = getRequiredElement("fireworks", HTMLDivElement);

interface UserCredentials {
    email: string;
    password: string;
}

const TEST_USER: UserCredentials = {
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

const validateEmail = (email: string, typeMismatch = false): string => {
    if (!email) {
        return "Введите электронную почту";
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (typeMismatch || !emailPattern.test(email)) {
        return "Введите электронную почту в формате example@mail.ru";
    }

    return "";
};

const validatePassword = (password: string, minLength: number): string => {
    if (!password) {
        return "Введите пароль";
    }

    if (password.length < minLength) {
        return `Пароль должен содержать не менее ${minLength} символов`;
    }

    return "";
};

const checkCredentials = (email: string, password: string): boolean => {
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

function saveAuthData(email: string, remember: boolean): void {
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

const setPasswordVisibility = (isVisible: boolean): void => {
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

const setCapsLockWarning = (isEnabled: boolean): void => {
    const message = isEnabled ? "Включён Caps Lock" : "";

    if (capsLockWarning.textContent !== message) {
        capsLockWarning.textContent = message;
    }
};

function handleCapsLock(event: KeyboardEvent): void {
    const isCapsLockEnabled = event.getModifierState("CapsLock");

    setCapsLockWarning(isCapsLockEnabled);
}

function showUserCard(email: string): void {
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

function handleStorageChange(event: StorageEvent): void {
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

const showError = (
    input: HTMLInputElement,
    errorElement: HTMLParagraphElement,
    message: string
): void => {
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

function handleLogin(event: SubmitEvent): void {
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

const getRandomNumber = (min: number, max: number): number => {
    return Math.random() * (max - min) + min;
};

function createFirework(x: number, y: number): void {
    for (let i = 0; i < PARTICLE_COUNT; i++) {
        const particle = document.createElement("div");

        particle.classList.add("firework-particle");

        const size = getRandomNumber(4, 8);
        const angle = getRandomNumber(0, Math.PI * 2);
        const distance = getRandomNumber(40, 95);
        const duration = getRandomNumber(800, 1500);

        const colorIndex = Math.floor(Math.random() * FIREWORK_COLORS.length);
        const color = FIREWORK_COLORS[colorIndex] ?? "#FFFFFF";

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
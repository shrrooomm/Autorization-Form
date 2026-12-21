interface LoginResponse {
    email: string;
}

export async function loginRequest(
    email: string,
    password: string,
    signal?: AbortSignal,
): Promise<LoginResponse> {
    const response = await fetch("/api/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            email,
            password,
        }),
        ...(signal ? { signal } : {}),
    });

    if (response.status === 401) {
        throw new Error("Неверная электронная почта или пароль");
    }

    if (!response.ok) {
        throw new Error("Ошибка сервера. Попробуйте позже");
    }

    const data: unknown = await response.json();

    if (
        typeof data !== "object" ||
        data === null ||
        !("email" in data) ||
        typeof data.email !== "string"
    ) {
        throw new Error("Некорректный ответ сервера");
    }

    return {
        email: data.email,
    };
}

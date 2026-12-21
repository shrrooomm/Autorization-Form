import type { IncomingMessage, ServerResponse } from "node:http";
import { setTimeout as delay } from "node:timers/promises";

import type { Plugin } from "vite";

import { checkCredentials } from "../src/auth";

const RESPONSE_DELAY = 1000;
const MAX_BODY_SIZE = 8192;

function sendResponse(
    response: ServerResponse,
    status: number,
    data: Record<string, string>,
): void {
    response.writeHead(status, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
    });

    response.end(JSON.stringify(data));
}

async function handleLoginRequest(
    request: IncomingMessage,
    response: ServerResponse,
): Promise<void> {
    if (request.method !== "POST") {
        sendResponse(response, 405, {
            message: "Метод не поддерживается",
        });

        return;
    }

    if (request.headers["content-type"]?.split(";")[0] !== "application/json") {
        sendResponse(response, 415, {
            message: "Ожидается формат application/json",
        });

        return;
    }

    const chunks: Buffer[] = [];
    let size = 0;

    for await (const chunk of request as AsyncIterable<Buffer>) {
        size += chunk.length;

        if (size > MAX_BODY_SIZE) {
            sendResponse(response, 413, {
                message: "Слишком большой запрос",
            });

            return;
        }

        chunks.push(chunk);
    }

    let data: unknown;

    try {
        data = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    } catch {
        sendResponse(response, 400, {
            message: "Некорректный формат данных",
        });

        return;
    }

    if (
        typeof data !== "object" ||
        data === null ||
        !("email" in data) ||
        !("password" in data) ||
        typeof data.email !== "string" ||
        typeof data.password !== "string"
    ) {
        sendResponse(response, 400, {
            message: "Некорректные данные",
        });

        return;
    }

    await delay(RESPONSE_DELAY);

    if (!checkCredentials(data.email, data.password)) {
        sendResponse(response, 401, {
            message: "Неверная электронная почта или пароль",
        });

        return;
    }

    sendResponse(response, 200, {
        email: data.email,
    });
}

function authMiddleware(request: IncomingMessage, response: ServerResponse): void {
    void handleLoginRequest(request, response).catch(() => {
        if (!response.headersSent) {
            sendResponse(response, 500, {
                message: "Внутренняя ошибка сервера",
            });
        }
    });
}

export function mockAuthApi(): Plugin {
    return {
        name: "mock-auth-api",

        configureServer(server) {
            server.middlewares.use("/api/login", authMiddleware);
        },

        configurePreviewServer(server) {
            server.middlewares.use("/api/login", authMiddleware);
        },
    };
}

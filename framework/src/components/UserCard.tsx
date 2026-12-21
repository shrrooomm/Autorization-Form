import { useEffect, useRef } from "react";

import { Button } from "./Button";
import { useAuthStore } from "../store/authStore";

interface UserCardProps {
    email: string;
}

export function UserCard({ email }: UserCardProps) {
    const logout = useAuthStore((state) => state.logout);

    const titleRef = useRef<HTMLHeadingElement>(null);

    useEffect(() => {
        titleRef.current?.focus();
    }, []);

    return (
        <section id="user-card" aria-labelledby="user-title">
            <h2 id="user-title" ref={titleRef} tabIndex={-1}>
                Добро пожаловать!
            </h2>

            <p>Вы успешно вошли в аккаунт</p>

            <p className="user-email" id="user-email">
                {email}
            </p>

            <Button className="logout-button" id="logout-button" onClick={logout}>
                Выйти
            </Button>
        </section>
    );
}

import { useEffect, useState } from "react";

import { Background } from "./components/Background";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { LoginForm } from "./components/LoginForm";
import { UserCard } from "./components/UserCard";
import { Fireworks } from "./components/Fireworks";

import { useAuthSync } from "./hooks/useAuthSync";
import { useAuthStore } from "./store/authStore";

export function App() {
    useAuthSync();

    const email = useAuthStore((state) => state.email);
    const [focusEmail, setFocusEmail] = useState(false);

    useEffect(() => {
        return useAuthStore.subscribe((state, previousState) => {
            if (previousState.email !== null && state.email === null) {
                setFocusEmail(true);
            }
        });
    }, []);

    return (
        <>
            <Background />

            <Header />

            <main>
                <Fireworks />

                {email !== null ? (
                    <UserCard email={email} />
                ) : (
                    <LoginForm focusEmail={focusEmail} />
                )}
            </main>

            <Footer />
        </>
    );
}

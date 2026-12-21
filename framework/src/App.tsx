import { Background } from "./components/Background";
import { Header } from "./components/Header";

import { useAuthSync } from "./hooks/useAuthSync";

export function App() {
    useAuthSync();

    return (
        <>
            <Background />
            <Header />
        </>
    );
}

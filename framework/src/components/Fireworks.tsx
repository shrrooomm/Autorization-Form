import { useEffect, useRef } from "react";

import { launchFireworks } from "../utils/fireworks";

const FIREWORK_INTERVAL = 5000;

export function Fireworks() {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const container = containerRef.current;

        if (!container) {
            return;
        }

        const mediaQuery = window.matchMedia(
            "(min-width: 800px) and (prefers-reduced-motion: no-preference) and (forced-colors: none)",
        );

        function launch(): void {
            if (!mediaQuery.matches || document.hidden || !container) {
                return;
            }

            launchFireworks(container);
        }

        launch();

        const intervalId = window.setInterval(launch, FIREWORK_INTERVAL);

        return () => {
            window.clearInterval(intervalId);

            container.getAnimations({ subtree: true }).forEach((animation) => {
                animation.cancel();
            });

            container.replaceChildren();
        };
    }, []);

    return <div ref={containerRef} className="fireworks" id="fireworks" aria-hidden="true" />;
}

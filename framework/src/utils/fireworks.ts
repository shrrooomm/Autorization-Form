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

const PARTICLE_COUNT = 40;

const getRandomNumber = (min: number, max: number): number => {
    return Math.random() * (max - min) + min;
};

function createFirework(container: HTMLDivElement, x: number, y: number): void {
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

        container.append(particle);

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
            },
        );

        animation.onfinish = () => {
            particle.remove();
        };
    }
}

export function launchFireworks(container: HTMLDivElement): void {
    const width = container.clientWidth;
    const height = container.clientHeight;

    const activeCard = container.parentElement?.querySelector("#login-form, #user-card");

    if (!(activeCard instanceof HTMLElement)) {
        return;
    }

    const cardWidth = activeCard.offsetWidth;
    const sideSpace = (width - cardWidth) / 2;

    const leftX = sideSpace / 2;
    const rightX = width - sideSpace / 2;

    const leftY = height * getRandomNumber(0.35, 0.65);
    const rightY = height * getRandomNumber(0.35, 0.65);

    createFirework(container, leftX, leftY);
    createFirework(container, rightX, rightY);
}

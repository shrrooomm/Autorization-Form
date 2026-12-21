import type { CSSProperties } from "react";

interface CloudProps {
    top: number;
    size: number;
    speed: number;
    delay: number;
}

interface CloudStyle extends CSSProperties {
    "--top": string;
    "--size": string;
    "--speed": string;
    "--delay": string;
}

export function Cloud({ top, size, speed, delay }: CloudProps) {
    const style: CloudStyle = {
        "--top": `${top}%`,
        "--size": `${size}px`,
        "--speed": `${speed}s`,
        "--delay": `${delay}s`,
    };

    return <div className="cloud" style={style} />;
}

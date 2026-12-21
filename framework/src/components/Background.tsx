import { Cloud } from "./Cloud";

import balloon from "../../images/balloon.svg";
import semyon from "../../images/semyon.svg";

const clouds = [
    { top: 5, size: 180, speed: 55, delay: -10 },
    { top: 12, size: 120, speed: 75, delay: -58 },
    { top: 20, size: 250, speed: 42, delay: -15 },
    { top: 28, size: 150, speed: 65, delay: -52 },
    { top: 36, size: 100, speed: 80, delay: -20 },
    { top: 43, size: 230, speed: 45, delay: -38 },
    { top: 51, size: 160, speed: 60, delay: -12 },
    { top: 58, size: 260, speed: 40, delay: -28 },
    { top: 66, size: 130, speed: 70, delay: -48 },
    { top: 73, size: 190, speed: 50, delay: -16 },
    { top: 81, size: 110, speed: 85, delay: -65 },
    { top: 87, size: 220, speed: 48, delay: -8 },
    { top: 3, size: 140, speed: 68, delay: -43 },
    { top: 16, size: 200, speed: 48, delay: -44 },
    { top: 32, size: 170, speed: 58, delay: -21 },
    { top: 55, size: 120, speed: 78, delay: -36 },
    { top: 76, size: 240, speed: 43, delay: -37 },
];

export function Background() {
    return (
        <div className="clouds" aria-hidden="true">
            {clouds.map((cloud) => (
                <Cloud key={cloud.top} {...cloud} />
            ))}

            <img className="flying-object balloon-left" src={balloon} alt="" />

            <img className="flying-object balloon-right" src={balloon} alt="" />

            <img className="flying-object secret-photo" src={semyon} alt="" />
        </div>
    );
}

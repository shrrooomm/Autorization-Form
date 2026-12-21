import type { ComponentProps } from "react";

interface CheckboxProps extends Omit<ComponentProps<"input">, "type" | "id"> {
    id: string;
    label: string;
}

export function Checkbox({ id, label, ...props }: CheckboxProps) {
    return (
        <div className="remember-login">
            <input {...props} type="checkbox" id={id} />

            <label htmlFor={id}>{label}</label>
        </div>
    );
}

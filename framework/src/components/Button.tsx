import type { ComponentProps } from "react";

interface ButtonProps extends ComponentProps<"button"> {
    isLoading?: boolean;
    loadingText?: string;
}

export function Button({
    children,
    isLoading = false,
    loadingText = "Загрузка...",
    disabled,
    type = "button",
    ...props
}: ButtonProps) {
    return (
        <button {...props} type={type} disabled={disabled || isLoading} aria-busy={isLoading}>
            {isLoading ? loadingText : children}
        </button>
    );
}

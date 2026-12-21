import type { ReactNode } from "react";

interface FormFieldProps {
    id: string;
    label: string;
    error: string;
    required?: boolean;
    children: ReactNode;
    hint?: ReactNode;
}

export function FormField({ id, label, error, required = false, children, hint }: FormFieldProps) {
    return (
        <div className="form-group">
            <label htmlFor={id}>
                {label}

                {required && (
                    <span className="required-text" aria-hidden="true">
                        обязательное поле
                    </span>
                )}
            </label>

            {children}

            <p className="error-message" id={`${id}-error`}>
                {error}
            </p>

            {hint}
        </div>
    );
}

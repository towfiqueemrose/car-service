import type { ReactNode } from 'react';

type AuthInputProps = {
    id: string;
    name?: string;
    label: string;
    type: 'text' | 'email' | 'tel' | 'password';
    value: string;
    onChange: (value: string) => void;
    error?: string;
    hint?: string;
    placeholder?: string;
    autoComplete?: string;
    inputMode?: 'text' | 'email' | 'tel' | 'numeric';
    dir?: 'ltr' | 'rtl';
    icon?: ReactNode;
    trailing?: ReactNode;
    describedBy?: string;
};

export function AuthInput({
    id,
    name,
    label,
    type,
    value,
    onChange,
    error,
    hint,
    placeholder,
    autoComplete,
    inputMode,
    dir,
    icon,
    trailing,
    describedBy,
}: AuthInputProps) {
    const describedByIds = [
        error ? `${id}-error` : null,
        hint ? `${id}-hint` : null,
        describedBy ?? null,
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div>
            <label htmlFor={id} className="field-label">
                {label}
            </label>
            <div className="relative">
                {icon ? (
                    <span
                        className="pointer-events-none absolute inset-y-0 left-0 flex w-11 items-center justify-center text-muted"
                        aria-hidden="true"
                    >
                        {icon}
                    </span>
                ) : null}
                <input
                    id={id}
                    name={name ?? id}
                    type={type}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    inputMode={inputMode}
                    dir={dir}
                    aria-invalid={Boolean(error)}
                    aria-describedby={describedByIds || undefined}
                    className={`field ${icon ? 'pl-11' : ''} ${
                        trailing ? 'pr-12' : ''
                    }`}
                />
                {trailing ? (
                    <span className="absolute inset-y-0 right-1.5 flex items-center">
                        {trailing}
                    </span>
                ) : null}
            </div>
            {error ? (
                <p id={`${id}-error`} className="mt-1.5 text-xs text-red-600">
                    {error}
                </p>
            ) : null}
            {hint ? (
                <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">
                    {hint}
                </p>
            ) : null}
        </div>
    );
}

type AuthCheckboxProps = {
    id: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
    error?: string;
    children: ReactNode;
};

export function AuthCheckbox({
    id,
    checked,
    onChange,
    error,
    children,
}: AuthCheckboxProps) {
    return (
        <div>
            <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-ink/80">
                <input
                    id={id}
                    name={id}
                    type="checkbox"
                    checked={checked}
                    onChange={(event) => onChange(event.target.checked)}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? `${id}-error` : undefined}
                    className="mt-0.5 h-[18px] w-[18px] shrink-0 cursor-pointer accent-brand"
                />
                <span>{children}</span>
            </label>
            {error ? (
                <p id={`${id}-error`} className="mt-1.5 text-xs text-red-600">
                    {error}
                </p>
            ) : null}
        </div>
    );
}

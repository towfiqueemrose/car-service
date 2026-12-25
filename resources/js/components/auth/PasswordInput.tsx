import { useState } from 'react';
import { EyeIcon, EyeOffIcon, LockIcon } from '@/components/icons';
import { AuthInput } from './AuthField';

type PasswordInputProps = {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    hint?: string;
    placeholder?: string;
    autoComplete?: string;
    describedBy?: string;
    showLabel: string;
    hideLabel: string;
};

export function PasswordInput({
    id,
    label,
    value,
    onChange,
    error,
    hint,
    placeholder,
    autoComplete,
    describedBy,
    showLabel,
    hideLabel,
}: PasswordInputProps) {
    const [visible, setVisible] = useState(false);

    return (
        <AuthInput
            id={id}
            label={label}
            type={visible ? 'text' : 'password'}
            value={value}
            onChange={onChange}
            error={error}
            hint={hint}
            placeholder={placeholder}
            autoComplete={autoComplete}
            dir="ltr"
            describedBy={describedBy}
            icon={<LockIcon className="h-[18px] w-[18px]" />}
            trailing={
                <button
                    type="button"
                    onClick={() => setVisible((current) => !current)}
                    aria-label={visible ? hideLabel : showLabel}
                    aria-pressed={visible}
                    title={visible ? hideLabel : showLabel}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center text-muted transition-colors hover:text-brand"
                >
                    {visible ? (
                        <EyeOffIcon className="h-[18px] w-[18px]" />
                    ) : (
                        <EyeIcon className="h-[18px] w-[18px]" />
                    )}
                </button>
            }
        />
    );
}

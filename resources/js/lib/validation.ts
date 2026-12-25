const BANGLA_DIGITS = '০১২৩৪৫৬৭৮৯';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalisePhone(value: string): string {
    return value
        .replace(/[০-৯]/g, (digit) => String(BANGLA_DIGITS.indexOf(digit)))
        .replace(/\D/g, '');
}

export function isValidBdMobile(value: string): boolean {
    const digits = normalisePhone(value);
    const local = digits.startsWith('880') ? `0${digits.slice(3)}` : digits;

    return /^01[3-9]\d{8}$/.test(local);
}

export function isValidEmail(value: string): boolean {
    return EMAIL_PATTERN.test(value.trim());
}

export const MIN_PASSWORD_LENGTH = 8;

export type PasswordStrength = 0 | 1 | 2 | 3;

export function passwordStrength(password: string): PasswordStrength {
    if (password.length < MIN_PASSWORD_LENGTH) {
        return password.length > 0 ? 1 : 0;
    }

    const hasLetters = /\p{L}/u.test(password);
    const hasNumber = /\d/.test(password);
    const hasSymbol = /[^\p{L}\d]/u.test(password);

    if (hasLetters && hasNumber && (password.length >= 10 || hasSymbol)) {
        return 3;
    }

    if (hasLetters && hasNumber) {
        return 2;
    }

    return 1;
}

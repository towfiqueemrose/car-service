import { ArrowRightIcon } from '@/components/icons';

type AuthSubmitButtonProps = {
    loading: boolean;
    label: string;
    loadingLabel: string;
};

export function AuthSubmitButton({
    loading,
    label,
    loadingLabel,
}: AuthSubmitButtonProps) {
    return (
        <button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            className="btn btn-primary group w-full"
        >
            {loading ? (
                <>
                    <span
                        className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white motion-reduce:animate-none"
                        aria-hidden="true"
                    />
                    {loadingLabel}
                </>
            ) : (
                <>
                    {label}
                    <ArrowRightIcon
                        className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                        aria-hidden="true"
                    />
                </>
            )}
        </button>
    );
}

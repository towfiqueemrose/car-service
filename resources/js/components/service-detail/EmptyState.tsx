export function EmptyState({ text }: { text: string }) {
    return (
        <p className="mt-6 border border-dashed border-line bg-mist/40 px-5 py-8 text-center text-sm text-muted">
            {text}
        </p>
    );
}

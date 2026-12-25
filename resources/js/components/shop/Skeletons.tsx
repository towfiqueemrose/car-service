export function ReviewsSkeleton({ label }: { label: string }) {
    return (
        <div role="status" aria-live="polite">
            <span className="sr-only">{label}</span>
            <div className="animate-pulse motion-reduce:animate-none">
                <div className="h-3 w-28 bg-line" />
                <div className="mt-3 h-8 w-64 max-w-full bg-line" />
                <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {[0, 1, 2].map((item) => (
                        <div
                            key={item}
                            className="border border-line bg-white p-6"
                        >
                            <div className="h-4 w-24 bg-line" />
                            <div className="mt-4 h-3 w-full bg-line" />
                            <div className="mt-2 h-3 w-5/6 bg-line" />
                            <div className="mt-2 h-3 w-2/3 bg-line" />
                            <div className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                                <div className="h-10 w-10 bg-line" />
                                <div>
                                    <div className="h-3 w-28 bg-line" />
                                    <div className="mt-2 h-3 w-20 bg-line" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export function FbtSkeleton({ label }: { label: string }) {
    return (
        <div role="status" aria-live="polite">
            <span className="sr-only">{label}</span>
            <div className="animate-pulse border border-line bg-white p-6 motion-reduce:animate-none sm:p-8">
                <div className="h-3 w-28 bg-line" />
                <div className="mt-3 h-8 w-64 max-w-full bg-line" />
                <div className="mt-7 flex flex-wrap gap-4">
                    {[0, 1, 2].map((item) => (
                        <div key={item} className="w-28 sm:w-36">
                            <div className="aspect-square w-full bg-line" />
                            <div className="mt-2 h-3 w-full bg-line" />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export function RelatedSkeleton({ label }: { label: string }) {
    return (
        <div role="status" aria-live="polite">
            <span className="sr-only">{label}</span>
            <div className="animate-pulse motion-reduce:animate-none">
                <div className="h-3 w-28 bg-line" />
                <div className="mt-3 h-8 w-56 max-w-full bg-line" />
                <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {[0, 1, 2, 3].map((item) => (
                        <div key={item} className="border border-line bg-white">
                            <div className="aspect-[4/3] w-full bg-line" />
                            <div className="p-5">
                                <div className="h-3 w-20 bg-line" />
                                <div className="mt-3 h-5 w-4/5 bg-line" />
                                <div className="mt-3 h-3 w-full bg-line" />
                                <div className="mt-2 h-3 w-2/3 bg-line" />
                                <div className="mt-6 h-4 w-24 bg-line" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

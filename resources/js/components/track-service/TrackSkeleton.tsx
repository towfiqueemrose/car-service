export function TrackSkeleton({ label }: { label: string }) {
    return (
        <div role="status" aria-live="polite">
            <span className="sr-only">{label}</span>

            <div className="animate-pulse space-y-6 motion-reduce:animate-none">
                <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <div className="h-3 w-20 bg-line" />
                        <div className="mt-3 h-7 w-48 bg-line" />
                        <div className="mt-2.5 h-3 w-36 bg-line" />
                    </div>
                    <div className="h-9 w-40 bg-line" />
                </div>

                <div className="border border-line bg-white p-6 sm:p-7">
                    <div className="h-3 w-28 bg-line" />
                    <div className="mt-6 grid grid-cols-4 gap-5 md:grid-cols-7">
                        {Array.from({ length: 7 }).map((_, index) => (
                            <div
                                key={index}
                                className={index > 3 ? 'hidden md:block' : ''}
                            >
                                <div className="h-9 w-9 rounded-full bg-line" />
                                <div className="mt-3 h-3 w-16 bg-line" />
                                <div className="mt-2 h-2.5 w-12 bg-line" />
                            </div>
                        ))}
                    </div>
                </div>

                <div className="grid gap-8 lg:grid-cols-12">
                    <div className="space-y-6 lg:col-span-7">
                        <div className="h-60 border border-line bg-white" />
                        <div className="h-36 border border-line bg-white" />
                    </div>
                    <div className="h-96 border border-line bg-white lg:col-span-5" />
                </div>
            </div>
        </div>
    );
}

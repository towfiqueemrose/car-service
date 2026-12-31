export function RelatedSkeleton() {
    return (
        <div
            className="animate-pulse motion-reduce:animate-none"
            aria-hidden="true"
        >
            <div className="h-3 w-28 bg-line" />
            <div className="mt-3 h-8 w-56 max-w-full bg-line" />
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {[0, 1, 2, 3].map((item) => (
                    <div key={item} className="border border-line bg-white">
                        <div className="aspect-[16/10] w-full bg-line" />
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
    );
}

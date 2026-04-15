const SkeletonPulse = ({ width = "w-full" }) => (
    <div className={`h-4 bg-[#2a2d36] rounded ${width} animate-pulse shadow-inner`}></div>
);

const DashboardSkeleton = () => {
    return (
        <div className="analytics-dashboard-skeleton p-8 space-y-8 bg-[#0a0b0e] min-h-screen">
            {/* KPI Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-[100px] bg-[#1a1c22] rounded-2xl border border-[#ffffff05] p-6 flex items-center space-x-4 animate-pulse">
                        <div className="w-10 h-10 rounded-xl bg-[#2a2d36]" />
                        <div className="flex-1 space-y-2">
                            <div className="h-3 bg-[#2a2d36] rounded w-1/2" />
                            <div className="h-5 bg-[#2a2d36] rounded w-3/4" />
                        </div>
                    </div>
                ))}
            </div>

            {/* AI Panel Skeleton */}
            <div className="h-[200px] bg-[#1a1c22] rounded-2xl border border-[#ffffff05] p-8 space-y-4 animate-pulse">
                <div className="h-6 bg-[#2a2d36] rounded w-1/4" />
                <div className="grid grid-cols-3 gap-6">
                    <div className="h-24 bg-[#21232a] rounded-xl" />
                    <div className="h-24 bg-[#21232a] rounded-xl" />
                    <div className="h-24 bg-[#21232a] rounded-xl" />
                </div>
            </div>

            {/* Large Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                    <div key={i} className="bg-[#1a1c22] rounded-2xl p-6 min-h-[300px] border border-[#ffffff05] space-y-4 animate-pulse">
                        <div className="flex justify-between items-center">
                            <div className="h-5 bg-[#2a2d36] rounded w-1/2" />
                            <div className="h-5 w-5 bg-[#2a2d36] rounded" />
                        </div>
                        <div className="flex-grow space-y-6 pt-4">
                            <SkeletonPulse />
                            <SkeletonPulse width="w-5/6" />
                            <div className="h-[120px] bg-[#21232a] rounded-xl w-full" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default DashboardSkeleton;

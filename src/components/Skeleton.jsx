// Skeleton Loading Components

export const SkeletonCard = ({ className = '' }) => (
  <div className={`animate-pulse bg-gray-200 rounded-2xl ${className}`}>
    <div className="p-5 flex items-center gap-4">
      <div className="w-14 h-14 bg-gray-300 rounded-xl"></div>
      <div className="flex-1 space-y-2">
        <div className="h-5 bg-gray-300 rounded w-3/4"></div>
        <div className="h-4 bg-gray-300 rounded w-1/2"></div>
      </div>
    </div>
  </div>
);

export const SkeletonTask = ({ className = '' }) => (
  <div className={`animate-pulse bg-white rounded-xl p-4 shadow ${className}`}>
    <div className="flex items-start gap-3">
      <div className="w-6 h-6 bg-gray-200 rounded"></div>
      <div className="flex-1 space-y-2">
        <div className="h-4 bg-gray-200 rounded w-full"></div>
        <div className="h-4 bg-gray-200 rounded w-2/3"></div>
      </div>
    </div>
  </div>
);

export const SkeletonTaskList = ({ count = 5 }) => (
  <div className="space-y-3">
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonTask key={i} />
    ))}
  </div>
);

export const SkeletonKPICard = ({ className = '' }) => (
  <div className={`animate-pulse bg-white rounded-xl p-4 shadow ${className}`}>
    <div className="space-y-3">
      <div className="flex justify-between items-start">
        <div className="h-4 bg-gray-200 rounded w-1/3"></div>
        <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
      </div>
      <div className="h-8 bg-gray-200 rounded w-1/2"></div>
      <div className="h-3 bg-gray-200 rounded w-2/3"></div>
      <div className="h-2 bg-gray-200 rounded-full w-full"></div>
    </div>
  </div>
);

export const SkeletonKPIGrid = ({ count = 6 }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonKPICard key={i} />
    ))}
  </div>
);

export const SkeletonText = ({ width = 'w-full', height = 'h-4' }) => (
  <div className={`animate-pulse bg-gray-200 rounded ${width} ${height}`}></div>
);

export const SkeletonAvatar = ({ size = 'w-10 h-10' }) => (
  <div className={`animate-pulse bg-gray-200 rounded-full ${size}`}></div>
);

// Full page skeleton for initial loads
export const SkeletonPage = () => (
  <div className="min-h-screen bg-gray-50 p-4">
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header skeleton */}
      <div className="animate-pulse flex items-center gap-4">
        <div className="w-10 h-10 bg-gray-200 rounded-lg"></div>
        <div className="flex-1 space-y-2">
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
        </div>
      </div>

      {/* Content skeletons */}
      <SkeletonCard className="h-24" />
      <SkeletonTaskList count={4} />
    </div>
  </div>
);

export default {
  Card: SkeletonCard,
  Task: SkeletonTask,
  TaskList: SkeletonTaskList,
  KPICard: SkeletonKPICard,
  KPIGrid: SkeletonKPIGrid,
  Text: SkeletonText,
  Avatar: SkeletonAvatar,
  Page: SkeletonPage,
};

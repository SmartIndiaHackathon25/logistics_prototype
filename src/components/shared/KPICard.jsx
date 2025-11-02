export default function KPICard({ title, value, unit, trend, icon, color = 'blue' }) {
  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    red: 'bg-red-500',
    yellow: 'bg-yellow-500',
    purple: 'bg-purple-500',
    orange: 'bg-orange-500',
  };

  const bgColor = colorClasses[color] || colorClasses.blue;

  return (
    <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <div className="flex items-baseline">
            <p className="text-3xl font-bold text-gray-900">{value}</p>
            {unit && <span className="ml-2 text-sm text-gray-500">{unit}</span>}
          </div>
          {trend && (
            <div className="mt-2 flex items-center">
              <span
                className={`text-sm font-medium ${
                  trend.direction === 'up'
                    ? trend.positive
                      ? 'text-green-600'
                      : 'text-red-600'
                    : trend.positive
                    ? 'text-red-600'
                    : 'text-green-600'
                }`}
              >
                {trend.direction === 'up' ? '↑' : '↓'} {trend.value}
              </span>
              <span className="ml-2 text-sm text-gray-500">{trend.label}</span>
            </div>
          )}
        </div>
        {icon && (
          <div className={`${bgColor} rounded-full p-3 text-white text-2xl`}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useSettingsContext } from '../../context/SettingsContext';
import { getCategoryInfo } from '../../constants/categories';

interface CategoryData {
  category: string;
  amount: number;
  percentage: number;
}

interface CategoryPieChartProps {
  data: CategoryData[];
  totalAmount: number;
  onDetailClick?: () => void;
}

export default function CategoryPieChart({ data, totalAmount, onDetailClick }: CategoryPieChartProps) {
  const { fc } = useSettingsContext();
  const chartData = data.map((item) => {
    const categoryInfo = getCategoryInfo(item.category, 'expense');
    return {
      name: item.category,
      value: item.amount,
      color: categoryInfo.color,
      percentage: item.percentage,
    };
  });

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          카테고리별 지출
        </h3>
        <button
          onClick={onDetailClick}
          className="text-sm text-blue-500 hover:text-blue-600 transition-colors"
        >
          상세 분석
        </button>
      </div>

      <div className="flex items-center gap-8">
        <div className="relative w-48 h-48">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
              >
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => fc(value as number)}
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xs text-gray-500 dark:text-gray-400">TOTAL EXPENSE</span>
            <span className="text-lg font-bold text-gray-900 dark:text-white">
              {(totalAmount / 10000).toFixed(1)}만
            </span>
          </div>
        </div>

        <div className="flex-1 space-y-3">
          {chartData.slice(0, 5).map((item) => (
            <div key={item.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">{item.name}</span>
              </div>
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {item.percentage.toFixed(0)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

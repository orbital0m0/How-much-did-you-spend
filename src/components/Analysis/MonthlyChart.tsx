import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useSettingsContext } from '../../context/SettingsContext';

interface MonthlyChartProps {
  data: { month: string; income: number; expense: number }[];
  showIncome?: boolean;
}

export default function MonthlyChart({ data, showIncome = false }: MonthlyChartProps) {
  const { fc } = useSettingsContext();
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          월별 지출 추이
        </h3>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-400" />
            <span className="text-sm text-gray-600 dark:text-gray-400">지출</span>
          </div>
          {showIncome && (
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-blue-400" />
              <span className="text-sm text-gray-600 dark:text-gray-400">수입</span>
            </div>
          )}
          <select className="text-sm border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-1 bg-white dark:bg-gray-700">
            <option>최근 6개월</option>
            <option>최근 12개월</option>
          </select>
        </div>
      </div>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="month"
              tick={{ fill: '#6b7280', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tick={{ fill: '#6b7280', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${(value / 10000).toFixed(0)}만`}
            />
            <Tooltip
              formatter={(value) => fc(value as number)}
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
              }}
            />
            {showIncome && (
              <Bar dataKey="income" fill="#60a5fa" radius={[4, 4, 0, 0]} name="수입" />
            )}
            <Bar dataKey="expense" fill="#f87171" radius={[4, 4, 0, 0]} name="지출" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

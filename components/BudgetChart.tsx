import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { AnalyzedBudget } from '../types';

interface BudgetChartProps {
  data: AnalyzedBudget[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 border border-gray-200 shadow-lg rounded-lg">
        <p className="font-bold text-gray-800">{label}</p>
        <p className="text-blue-600">ได้รับ: {payload[0].value.toLocaleString()} บาท</p>
        <p className="text-purple-600">ใช้ไป: {payload[1].value.toLocaleString()} บาท</p>
        <p className="text-gray-500 text-sm mt-1">
          (% การเบิกจ่าย: {((payload[1].value / payload[0].value) * 100).toFixed(1)}%)
        </p>
      </div>
    );
  }
  return null;
};

export const BudgetChart: React.FC<BudgetChartProps> = ({ data }) => {
  return (
    <div className="w-full h-[400px] bg-white p-4 rounded-xl shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-700 mb-4">กราฟเปรียบเทียบ งบประมาณ vs การเบิกจ่าย</h3>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis 
            dataKey="department" 
            tick={{ fontSize: 12 }} 
            interval={0} 
            angle={-45} 
            textAnchor="end" 
            height={80}
          />
          <YAxis tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Bar dataKey="budget_allocated" name="งบที่ได้รับ" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          <Bar dataKey="budget_spent" name="เบิกจ่ายจริง" fill="#8b5cf6" radius={[4, 4, 0, 0]}>
             {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.is_efficient ? '#10b981' : '#ef4444'} fillOpacity={0.8} />
              ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

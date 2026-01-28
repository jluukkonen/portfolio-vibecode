import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { CHART_DATA } from '../constants';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/90 backdrop-blur-md p-4 border border-gray-100 shadow-xl rounded-lg font-sans">
        <p className="font-serif text-lg font-bold text-deep-blue mb-1">{label}</p>
        <p className="text-sm text-gray-600">
          Score: <span className="font-bold text-indigo-600">{payload[0].value}</span> / 5
        </p>
      </div>
    );
  }
  return null;
};

const DataChart: React.FC = () => {
  return (
    <div className="w-full h-[400px] md:h-[500px] my-12 bg-white/50 rounded-2xl p-6 border border-white shadow-sm">
      <h3 className="font-serif text-2xl mb-6 text-center text-gray-800">Self-Reported Confidence & Motivation</h3>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={CHART_DATA}
          layout="vertical"
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e5e7eb" />
          <XAxis type="number" domain={[0, 5]} hide />
          <YAxis 
            dataKey="category" 
            type="category" 
            width={180} 
            tick={{ fontFamily: 'Inter', fontSize: 12, fill: '#4b5563' }}
            interval={0}
          />
          <Tooltip cursor={{ fill: 'transparent' }} content={<CustomTooltip />} />
          <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={32}>
             {CHART_DATA.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <p className="text-center text-xs text-gray-400 mt-2 font-sans italic">Figure 1. Self-reported confidence levels (2025)</p>
    </div>
  );
};

export default DataChart;
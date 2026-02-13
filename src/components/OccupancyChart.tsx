import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { OccupancyPoint } from '../types';

interface OccupancyChartProps {
    data: OccupancyPoint[];
}

const OccupancyChart: React.FC<OccupancyChartProps> = ({ data }) => {
    return (
        <div className="glass p-6 rounded-xl h-full flex flex-col">
            <h3 className="text-xl font-serif mb-4">Live Occupancy Trends</h3>
            <div className="flex-1 w-full min-h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorOccupancy" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
                                <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E5E5" />
                        <XAxis dataKey="timestamp" tick={{ fill: '#666', fontSize: 12 }} />
                        <YAxis tick={{ fill: '#666', fontSize: 12 }} />
                        <Tooltip
                            contentStyle={{ background: '#fff', border: '1px solid #ccc', borderRadius: '8px' }}
                            itemStyle={{ color: '#8884d8' }}
                        />
                        <Area
                            type="monotone"
                            dataKey="occupancy"
                            stroke="#8884d8"
                            fillOpacity={1}
                            fill="url(#colorOccupancy)"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default OccupancyChart;

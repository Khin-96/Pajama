import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { OccupancyPoint } from '../../types';

interface ZoneOccupancyBarChartProps {
    data: OccupancyPoint[];
}

const ZoneOccupancyBarChart: React.FC<ZoneOccupancyBarChartProps> = ({ data }) => {
    return (
        <div className="glass rounded-2xl p-6 h-full flex flex-col">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-serif">Zone Occupancy</h2>
                <span className="text-xs uppercase tracking-[0.3em] text-ink/40">Real-time Load</span>
            </div>
            <div className="flex-1 mt-6 min-h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data}>
                        <XAxis
                            dataKey="zone"
                            stroke="rgba(12,12,12,0.1)"
                            tick={{ fill: "rgba(12,12,12,0.4)", fontSize: 10 }}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis
                            stroke="rgba(12,12,12,0.1)"
                            tick={{ fill: "rgba(12,12,12,0.4)", fontSize: 10 }}
                            tickLine={false}
                            axisLine={false}
                        />
                        <Tooltip
                            contentStyle={{
                                background: "rgba(255, 255, 255, 0.9)",
                                backdropFilter: "blur(8px)",
                                border: "1px solid rgba(12,12,12,0.1)",
                                borderRadius: "12px",
                                color: "#0B0B0B"
                            }}
                            cursor={{ fill: 'rgba(0,0,0,0.02)' }}
                        />
                        <Bar dataKey="occupancy" radius={[6, 6, 0, 0]}>
                            {data.map((entry, index) => (
                                <Cell
                                    key={`cell-${index}`}
                                    fill={entry.pct > 90 ? '#ef4444' : entry.pct > 70 ? '#f59e0b' : '#0B0B0B'}
                                />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default ZoneOccupancyBarChart;

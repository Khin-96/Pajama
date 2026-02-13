import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import { RatePoint } from '../../types';

interface EntryRateChartProps {
    data: RatePoint[];
}

const EntryRateChart: React.FC<EntryRateChartProps> = ({ data }) => {
    return (
        <div className="glass rounded-2xl p-6 h-full flex flex-col">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-serif">Entry Rate</h2>
                <span className="text-xs uppercase tracking-[0.3em] text-ink/40">people / min</span>
            </div>
            <div className="flex-1 mt-6 min-h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id="rateFill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#0B0B0B" stopOpacity={0.15} />
                                <stop offset="100%" stopColor="#0B0B0B" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <XAxis
                            dataKey="t"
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
                                boxShadow: "0 10px 30px rgba(0,0,0,0.05)",
                                color: "#0B0B0B"
                            }}
                        />
                        <Area
                            type="monotone"
                            dataKey="rate"
                            stroke="#0B0B0B"
                            strokeWidth={2}
                            fill="url(#rateFill)"
                            animationDuration={800}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default EntryRateChart;

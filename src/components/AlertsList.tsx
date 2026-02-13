import React from 'react';
import { Alert } from '../types';

interface AlertsListProps {
    alerts: Alert[];
}

const AlertsList: React.FC<AlertsListProps> = ({ alerts }) => {
    return (
        <div className="glass p-6 rounded-xl flex flex-col gap-4 h-full">
            <h3 className="text-xl font-serif">Recent Alerts</h3>
            <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin">
                {alerts.length === 0 ? (
                    <p className="text-ink/40 text-sm">No alerts at this time.</p>
                ) : (
                    alerts.map((alert) => (
                        <div
                            key={alert.id}
                            className={`p-4 rounded-lg border-l-4 ${alert.severity === 'critical' ? 'bg-red-50 border-red-500 text-red-700' :
                                    alert.severity === 'warning' ? 'bg-yellow-50 border-yellow-500 text-yellow-800' :
                                        'bg-blue-50 border-blue-500 text-blue-700'
                                }`}
                        >
                            <div className="flex justify-between items-start mb-1">
                                <span className="font-medium text-sm uppercase tracking-wide">{alert.severity}</span>
                                <span className="text-xs opacity-70">{new Date(alert.timestamp).toLocaleTimeString()}</span>
                            </div>
                            <p className="text-sm">{alert.message}</p>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default AlertsList;

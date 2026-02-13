import React from 'react';

interface LiveLogProps {
    events: string[];
}

const LiveLog: React.FC<LiveLogProps> = ({ events }) => {
    return (
        <div className="glass rounded-2xl p-6 h-full flex flex-col">
            <h2 className="text-2xl font-serif">Live Log</h2>
            <div className="mt-6 space-y-3 text-sm text-ink/70 flex-1 overflow-y-auto">
                {events.map((event, index) => (
                    <div key={`${index}-${event}`} className="flex items-center gap-3">
                        <span className="h-2 w-2 rounded-full bg-ink/40 flex-shrink-0" />
                        <span>{event}</span>
                    </div>
                ))}
                {events.length === 0 && (
                    <p className="text-ink/40">Awaiting first entry event...</p>
                )}
            </div>
        </div>
    );
};

export default LiveLog;

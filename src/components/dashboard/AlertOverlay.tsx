import React, { useEffect, useState } from 'react';
import { ZoneState } from '../../types';
import { RISK_TONE } from '../../constants';

interface AlertOverlayProps {
    criticalZone?: ZoneState;
}

const AlertOverlay: React.FC<AlertOverlayProps> = ({ criticalZone }) => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        if (criticalZone) {
            setIsVisible(true);
        } else {
            setIsVisible(false);
        }
    }, [criticalZone]);

    if (!criticalZone && !isVisible) return null;

    return (
        <div
            className={`fixed top-6 left-1/2 -translate-x-1/2 z-[100] w-[95%] max-w-2xl transition-all duration-500 transform ${isVisible && criticalZone ? 'translate-y-0 opacity-100' : '-translate-y-12 opacity-0 pointer-events-none'
                }`}
        >
            <div className={`rounded-2xl border-2 p-6 shadow-2xl backdrop-blur-xl ${RISK_TONE.critical.wrap} animate-pulse-subtle`}>
                <div className="flex items-start gap-4">
                    <div className="bg-red-600 text-white rounded-full p-2 flex-shrink-0">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                    <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                            <p className={`text-sm uppercase font-bold tracking-[0.2em] ${RISK_TONE.critical.label}`}>CRITICAL ALERT</p>
                            <button
                                onClick={() => setIsVisible(false)}
                                className="text-ink/40 hover:text-ink transition-colors"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                            </button>
                        </div>
                        <h2 className={`text-xl font-bold ${RISK_TONE.critical.title}`}>
                            Immediate response required at {criticalZone?.name}
                        </h2>
                        <p className={`mt-2 text-sm leading-relaxed ${RISK_TONE.critical.body}`}>
                            {criticalZone && `Dispatch security and response staff to ${criticalZone.name}. Announce controlled flow and open alternate routes.`}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AlertOverlay;

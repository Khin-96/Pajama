import { useState, useEffect, useRef } from "react";
import { ZoneState, RatePoint, RiskLevel } from "../types";
import { ZONES_CONFIG, ACTION_MAP, TICK_MS, MAX_POINTS } from "../constants";
import { clamp, formatTime, computeRisk } from "../utils/safetyUtils";

const seedSeries = (): RatePoint[] => {
    const now = new Date();
    return Array.from({ length: 10 }, (_, i) => ({
        t: formatTime(new Date(now.getTime() - (9 - i) * TICK_MS)),
        rate: 100 + i * 2
    }));
};

export const useCrowdSimulation = () => {
    const [entryRate, setEntryRate] = useState(110);
    const [rateSeries, setRateSeries] = useState<RatePoint[]>(seedSeries);
    const [zones, setZones] = useState<ZoneState[]>(() =>
        ZONES_CONFIG.map((zone) => ({
            ...zone,
            occupancy: Math.round(zone.capacity * 0.45),
            minutesToUnsafe: 30,
            risk: "safe" as RiskLevel,
            actions: ACTION_MAP[zone.name].safe
        }))
    );
    const [events, setEvents] = useState<string[]>([]);
    const rateHistoryRef = useRef<number[]>(seedSeries().map((point) => point.rate));

    useEffect(() => {
        const interval = setInterval(() => {
            setEntryRate((prevRate) => {
                const nextRate = clamp(prevRate + (Math.random() - 0.5) * 24, 40, 260);
                const now = new Date();

                setRateSeries((prevSeries) => {
                    const nextSeries = [...prevSeries, { t: formatTime(now), rate: Math.round(nextRate) }];
                    return nextSeries.slice(-MAX_POINTS);
                });

                rateHistoryRef.current = [...rateHistoryRef.current, nextRate].slice(-8);
                const avgRate =
                    rateHistoryRef.current.reduce((sum, value) => sum + value, 0) /
                    Math.max(rateHistoryRef.current.length, 1);
                const spike = nextRate > avgRate * 1.5 && nextRate > 150;
                const tickMinutes = TICK_MS / 60000;

                setZones((prevZones) =>
                    prevZones.map((zone) => {
                        const inflowPerMin = nextRate * zone.share;
                        const nextOccupancy = clamp(
                            zone.occupancy + inflowPerMin * tickMinutes,
                            0,
                            zone.capacity
                        );
                        const unsafeThreshold = zone.capacity * zone.unsafePct;
                        const minutesToUnsafe = inflowPerMin > 0
                            ? Math.max(0, (unsafeThreshold - nextOccupancy) / inflowPerMin)
                            : Infinity;
                        const occPct = nextOccupancy / zone.capacity;
                        const risk = computeRisk(occPct, minutesToUnsafe, spike);

                        return {
                            ...zone,
                            occupancy: Math.round(nextOccupancy),
                            minutesToUnsafe: Number.isFinite(minutesToUnsafe)
                                ? Number(minutesToUnsafe.toFixed(1))
                                : 999,
                            risk,
                            actions: ACTION_MAP[zone.name][risk]
                        };
                    })
                );

                setEvents((prevEvents) => {
                    const stamp = formatTime(now);
                    const count = Math.max(4, Math.round(nextRate / 10));
                    const next = [`${stamp} • +${count} entrants logged`, ...prevEvents];
                    return next.slice(0, 5);
                });

                return Math.round(nextRate);
            });
        }, TICK_MS);

        return () => clearInterval(interval);
    }, []);

    return { entryRate, rateSeries, zones, events };
};

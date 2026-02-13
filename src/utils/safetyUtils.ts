import { RiskLevel } from "../types";

export const clamp = (value: number, min: number, max: number) =>
    Math.min(max, Math.max(min, value));

export const formatTime = (date: Date) =>
    date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

export const computeRisk = (occPct: number, minutesToUnsafe: number, spike: boolean): RiskLevel => {
    if (occPct > 0.9 || minutesToUnsafe < 5 || spike) return "critical";
    if (occPct >= 0.7 || minutesToUnsafe <= 15) return "warning";
    return "safe";
};

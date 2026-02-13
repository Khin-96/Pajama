import { ZoneConfig, RiskLevel } from "../types";

export const TICK_MS = 2000;
export const MAX_POINTS = 30;

export const ZONES_CONFIG: ZoneConfig[] = [
    { name: "Stage", capacity: 3200, share: 0.7, unsafePct: 0.9 },
    { name: "Food Court", capacity: 1200, share: 0.2, unsafePct: 0.9 },
    { name: "VIP", capacity: 500, share: 0.1, unsafePct: 0.9 }
];

export const ACTION_MAP: Record<string, Record<RiskLevel, string[]>> = {
    Stage: {
        safe: [
            "Maintain steady entry",
            "Keep monitoring stage density",
            "Broadcast calm movement messaging",
            "Keep exits unobstructed"
        ],
        warning: [
            "Slow entry rate by 20%",
            "Redirect flow to Food Court",
            "Increase steward visibility near stage",
            "Open secondary aisle buffers"
        ],
        critical: [
            "Pause entry for 3–5 minutes",
            "Open an additional gate",
            "Create one-way flow near stage",
            "Dispatch response team to stage",
            "Coordinate with security for crowd split"
        ]
    },
    "Food Court": {
        safe: [
            "Maintain flow",
            "Promote seating availability",
            "Monitor choke points",
            "Keep queue lanes aligned"
        ],
        warning: [
            "Route entrants to Stage",
            "Open overflow seating",
            "Stagger vendor queues",
            "Increase aisle spacing"
        ],
        critical: [
            "Hold entry",
            "Deploy crowd stewards",
            "Create buffer lanes",
            "Request security support",
            "Open temporary exit lane"
        ]
    },
    VIP: {
        safe: [
            "Maintain checks",
            "Monitor VIP corridor",
            "Keep VIP lounge within limits"
        ],
        warning: [
            "Pause VIP entry",
            "Reinforce lane controls",
            "Limit group arrivals"
        ],
        critical: [
            "Temporarily close VIP gate",
            "Reroute to Stage",
            "Assign security to VIP corridor",
            "Hold all VIP check-ins"
        ]
    }
};

export const RISK_LABELS: Record<RiskLevel, string> = {
    safe: "Safe",
    warning: "Warning",
    critical: "Critical"
};

export const RISK_CLASSES: Record<RiskLevel, string> = {
    safe: "text-emerald-700 border-emerald-700/40",
    warning: "text-amber-700 border-amber-700/40",
    critical: "text-red-700 border-red-700/40"
};

export const RISK_TONE: Record<RiskLevel, { wrap: string; label: string; title: string; body: string }> = {
    safe: {
        wrap: "border-emerald-700/40 bg-emerald-50/60",
        label: "text-emerald-800",
        title: "text-emerald-900",
        body: "text-emerald-900/80"
    },
    warning: {
        wrap: "border-amber-700/40 bg-amber-50/60",
        label: "text-amber-800",
        title: "text-amber-900",
        body: "text-amber-900/80"
    },
    critical: {
        wrap: "border-red-700/40 bg-red-50/70",
        label: "text-red-700",
        title: "text-red-900",
        body: "text-red-900/80"
    }
};

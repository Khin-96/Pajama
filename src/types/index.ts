export type RiskLevel = "safe" | "warning" | "critical";

export interface ZoneConfig {
    name: string;
    capacity: number;
    share: number;
    unsafePct: number;
}

export interface ZoneState extends ZoneConfig {
    occupancy: number;
    minutesToUnsafe: number;
    risk: RiskLevel;
    actions: string[];
}

export interface RatePoint {
    t: string;
    rate: number;
}

export interface OccupancyPoint {
    zone: string;
    occupancy: number;
    capacity: number;
    pct: number;
}

export interface SimulationState {
    entryRate: number;
    rateSeries: RatePoint[];
    zones: ZoneState[];
    events: string[];
}

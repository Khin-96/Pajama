import { useEffect, useState, useMemo, useRef } from "react";
import {
    Area,
    AreaChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
    CartesianGrid,
    Bar,
    BarChart,
    Cell
} from "recharts";
import { useGoogleLogin } from "@react-oauth/google";
import { motion, AnimatePresence } from "framer-motion";
import { Toaster, toast } from "sonner";

const TICK_MS = 2000;
const MAX_POINTS = 30;

type View = "dashboard" | "logistics" | "sectors" | "analytics" | "settings";
type RiskLevel = "safe" | "warning" | "critical";
type ZoneType = "stage" | "gate" | "hospitality" | "access";

type ZoneConfig = {
    name: string;
    type: ZoneType;
    capacity: number;
    share: number;
    unsafePct: number;
};

type ZoneState = ZoneConfig & {
    occupancy: number;
    minutesToUnsafe: number;
    risk: RiskLevel;
    actions: string[];
};

type RatePoint = {
    t: string;
    rate: number;
};

type UserData = {
    name: string;
    email: string;
    picture: string;
};

const ZONES: ZoneConfig[] = [
    { name: "Main Stage", type: "stage", capacity: 3200, share: 0.7, unsafePct: 0.85 },
    { name: "Food Court", type: "hospitality", capacity: 1400, share: 0.2, unsafePct: 0.9 },
    { name: "VIP Lounge", type: "hospitality", capacity: 400, share: 0.1, unsafePct: 0.75 },
    { name: "North Gate", type: "gate", capacity: 800, share: 0.05, unsafePct: 0.8 },
    { name: "South Gate", type: "gate", capacity: 800, share: 0.05, unsafePct: 0.8 }
];

const getContextActions = (type: ZoneType, risk: RiskLevel): string[] => {
    if (risk === "safe") return ["Monitor", "Normal Ops"];

    const actions: Record<ZoneType, Record<Exclude<RiskLevel, "safe">, string[]>> = {
        stage: {
            warning: ["Check Barriers", "Deploy Front Stewards", "Equalize Density"],
            critical: ["Pause Event", "Emergency Lighting", "Request EMT Assist", "Open Pit Exits"]
        },
        gate: {
            warning: ["Open Queue B", "Deploy Guard Surge", "Check Entry Speed"],
            critical: ["Close Gate", "Redirect to South", "Perimeter Response", "Halt Ticketing"]
        },
        hospitality: {
            warning: ["Clear Exit Ways", "Steward Alert", "Slow Service"],
            critical: ["Evacuate Zone", "Deploy Fire Safety", "Secure Inventory"]
        },
        access: {
            warning: ["Deploy Guiding Stars", "Limit Flow"],
            critical: ["Hard Stop Flow", "Deploy Crowd Control"]
        }
    };

    return actions[type][risk as Exclude<RiskLevel, "safe">];
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const formatTime = (date: Date) => date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

const computeRisk = (occPct: number, mins: number): RiskLevel => {
    if (occPct > 0.9 || mins < 5) return "critical";
    if (occPct >= 0.7 || mins <= 15) return "warning";
    return "safe";
};

function LoginPage({ onLogin }: { onLogin: (user: UserData) => void }) {
    const login = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
            });
            const data = await res.json();
            onLogin({ name: data.name, email: data.email, picture: data.picture });
        },
    });

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <div className="bg-white p-8 rounded-xl border border-slate-200 w-full max-w-[380px] shadow-lg shadow-slate-200/50">
                <h1 className="text-2xl font-bold text-center mb-8 text-slate-900 font-sans tracking-tight">CrowdSafe Terminal</h1>
                <div className="space-y-6">
                    <div className="space-y-1.5">
                        <label className="text-sm font-medium text-slate-700">Username</label>
                        <input type="text" placeholder="Enter your username" className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/5 focus:border-slate-400" />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-sm font-medium text-slate-700">Password</label>
                        <input type="password" placeholder="Enter your password" className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/5 focus:border-slate-400" />
                    </div>
                    <button onClick={() => login()} className="w-full bg-[#007bff] hover:bg-[#0069d9] text-white font-semibold py-3 rounded-lg transition-all flex items-center justify-center gap-2">
                        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" /><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>
                        Log in with Google
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function App() {
    const [user, setUser] = useState<UserData | null>(null);
    const [activeView, setActiveView] = useState<View>("dashboard");
    const [search, setSearch] = useState("");
    const [isHighFlowMode, setIsHighFlowMode] = useState(false);

    const notifiedZones = useRef<Set<string>>(new Set());

    const [rateSeries, setRateSeries] = useState<RatePoint[]>(() => {
        const now = new Date();
        return Array.from({ length: 15 }, (_, i) => ({
            t: formatTime(new Date(now.getTime() - (15 - i) * TICK_MS)),
            rate: 100 + Math.random() * 20
        }));
    });
    const [zones, setZones] = useState<ZoneState[]>(() => ZONES.map(z => ({
        ...z, occupancy: Math.round(z.capacity * 0.45), minutesToUnsafe: 30, risk: "safe", actions: getContextActions(z.type, "safe")
    })));

    useEffect(() => {
        if (!user) return;
        const interval = setInterval(() => {
            setRateSeries(prev => {
                const lastRate = prev[prev.length - 1].rate;
                const delta = isHighFlowMode ? (Math.random() * 25 + 5) : (Math.random() - 0.5) * 12;
                const nextRate = clamp(lastRate + delta, 60, isHighFlowMode ? 350 : 250);
                const timeStr = formatTime(new Date());
                const updatedSeries = [...prev, { t: timeStr, rate: Math.round(nextRate) }].slice(-MAX_POINTS);

                setZones(zs => zs.map(z => {
                    const incoming = nextRate * z.share;
                    const flowFactor = isHighFlowMode ? 1.8 : 1.0;
                    const newOcc = clamp(z.occupancy + (incoming * (TICK_MS / 60000) * flowFactor), 0, z.capacity);
                    const mins = (z.capacity * z.unsafePct - newOcc) / Math.max(1, incoming);
                    const risk = computeRisk(newOcc / z.capacity, mins);

                    if (risk === "critical" && !notifiedZones.current.has(z.name)) {
                        toast.error(`CRITICAL BREACH IMMINENT: ${z.name}`, {
                            description: `Deploy emergency protocols immediately. ETA: ${mins.toFixed(1)}m.`,
                            duration: 5000,
                        });
                        notifiedZones.current.add(z.name);
                    } else if (risk === "warning" && !notifiedZones.current.has(`${z.name}-warning`)) {
                        toast.warning(`WARNING: ${z.name} Load Rising`, {
                            description: `Utilization at ${Math.round((newOcc / z.capacity) * 100)}%. Deploying additional monitors.`,
                            duration: 3000,
                        });
                        notifiedZones.current.add(`${z.name}-warning`);
                    } else if (risk === "safe") {
                        notifiedZones.current.delete(z.name);
                        notifiedZones.current.delete(`${z.name}-warning`);
                    }

                    return { ...z, occupancy: Math.round(newOcc), minutesToUnsafe: Number(mins.toFixed(1)), risk, actions: getContextActions(z.type, risk) };
                }));

                return updatedSeries;
            });
        }, TICK_MS);
        return () => clearInterval(interval);
    }, [user, isHighFlowMode]);

    const filteredZones = useMemo(() =>
        zones.filter(z => z.name.toLowerCase().includes(search.toLowerCase())),
        [zones, search]);

    if (!user) return <LoginPage onLogin={setUser} />;

    return (
        <div className="flex h-screen bg-slate-50 text-slate-900 font-sans selection:bg-slate-900 selection:text-white">
            <Toaster position="top-right" richColors />
            <aside className="w-64 bg-slate-900 text-white flex flex-col p-6 shrink-0 z-50 shadow-2xl">
                <div className="flex items-center gap-3 mb-10 px-2" onClick={() => setActiveView("dashboard")}>
                    <div className="h-7 w-7 bg-white text-slate-900 flex items-center justify-center font-bold rounded-md">C</div>
                    <span className="font-bold tracking-tight cursor-pointer">CrowdSafe</span>
                </div>

                <nav className="flex-1 space-y-1">
                    <div onClick={() => setActiveView("dashboard")} className={`nav-item ${activeView === "dashboard" ? "active" : "text-slate-400"}`}>Dashboard</div>
                    <div onClick={() => setActiveView("logistics")} className={`nav-item ${activeView === "logistics" ? "active" : "text-slate-400"}`}>Logistics</div>
                    <div onClick={() => setActiveView("sectors")} className={`nav-item ${activeView === "sectors" ? "active" : "text-slate-400"}`}>Sectors</div>
                    <div onClick={() => setActiveView("analytics")} className={`nav-item ${activeView === "analytics" ? "active" : "text-slate-400"}`}>Analytics</div>
                    <div onClick={() => setActiveView("settings")} className={`nav-item ${activeView === "settings" ? "active" : "text-slate-400"}`}>Settings</div>
                </nav>

                <div className="pt-6 border-t border-slate-800 px-2">
                    <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Simulation Core</p>
                </div>
            </aside>

            <main className="flex-1 flex flex-col overflow-y-auto scrollbar-hide">
                <header className="px-8 py-6 flex justify-between items-center bg-white border-b border-slate-200 sticky top-0 z-40">
                    <div className="flex items-center gap-8">
                        <div>
                            <h1 className="text-xl font-bold text-slate-900 capitalize italic tracking-tight">{activeView}</h1>
                            <p className="text-xs text-slate-500 font-medium">Predictive Monitoring Station</p>
                        </div>
                        <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-lg border border-slate-200">
                            <span className={`text-[9px] font-black uppercase tracking-wider ${isHighFlowMode ? 'text-red-500' : 'text-slate-400'}`}>
                                {isHighFlowMode ? 'SURGE STATE' : 'NORMALIZED'}
                            </span>
                            <button
                                onClick={() => setIsHighFlowMode(!isHighFlowMode)}
                                className={`px-4 py-1.5 rounded-md text-[9px] font-black uppercase transition-all ${isHighFlowMode ? 'bg-red-500 text-white shadow-lg shadow-red-200' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}`}
                            >
                                {isHighFlowMode ? 'RESTORE NORMALCY' : 'TRIGGER SURGE'}
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="relative w-64">
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search sectors..."
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-4 text-xs font-medium focus:ring-1 focus:ring-slate-900 transition-all outline-none"
                            />
                        </div>
                        <div className="h-px w-6 bg-slate-200 rotate-90" />
                        <div className="flex items-center gap-3 pr-2">
                            <div className="text-right">
                                <p className="text-sm font-bold tracking-tight">{user.name}</p>
                                <p className="text-[10px] text-slate-500 font-black uppercase tracking-tighter italic">Mission Lead</p>
                            </div>
                            <img src={user.picture} className="h-9 w-9 rounded-full border border-slate-200 shadow-sm" />
                        </div>
                    </div>
                </header>

                <div className="p-8">
                    <AnimatePresence>
                        {isHighFlowMode && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                                className="mb-8 overflow-hidden"
                            >
                                <div className="bg-red-600 text-white p-5 rounded-xl flex items-center justify-between shadow-xl shadow-red-200/50">
                                    <div className="flex items-center gap-4">
                                        <div className="animate-pulse bg-white p-2 rounded-full text-red-600 font-black text-xs">!</div>
                                        <div>
                                            <p className="text-xs font-black uppercase tracking-[0.2em] leading-none mb-1">System Overload Alert</p>
                                            <p className="text-sm font-bold opacity-90">Simulating acute surge at primary entry points. Activating emergency protocols.</p>
                                        </div>
                                    </div>
                                    <div className="bg-white/10 px-4 py-2 rounded-lg border border-white/20">
                                        <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Status</p>
                                        <p className="text-sm font-black italic uppercase tracking-tighter">SURGE ACTIVE</p>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {activeView === "dashboard" && (
                        <div className="space-y-8">
                            <div className="grid grid-cols-4 gap-6">
                                <div className="data-card group hover:border-slate-400 transition-colors">
                                    <p className="label-sm">Entry Rate</p>
                                    <div className="flex items-baseline gap-2">
                                        <h3 className={`value-lg transition-colors ${isHighFlowMode ? 'text-red-600' : 'text-slate-900'}`}>{rateSeries[rateSeries.length - 1].rate}</h3>
                                        <span className="text-[10px] font-black text-slate-400 uppercase italic">/min</span>
                                    </div>
                                </div>
                                <div className="data-card">
                                    <p className="label-sm">Total Facility Load</p>
                                    <div className="flex items-baseline gap-2">
                                        <h3 className="value-lg">{zones.reduce((s, z) => s + z.occupancy, 0).toLocaleString()}</h3>
                                        <span className="text-[10px] font-black text-slate-400 uppercase italic">HC</span>
                                    </div>
                                </div>
                                <div className="data-card">
                                    <p className="label-sm">Breach Alerts</p>
                                    <h3 className={`value-lg ${zones.some(z => z.risk === 'critical') ? 'text-red-600' : 'text-slate-900'}`}>{zones.filter(z => z.risk === 'critical').length}</h3>
                                </div>
                                <div className="data-card">
                                    <p className="label-sm">Analysis Accuracy</p>
                                    <h3 className="value-lg text-emerald-600 tracking-tighter">98.4<span className="text-sm">%</span></h3>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-6">
                                <div className="col-span-2 data-card flex flex-col min-h-[450px]">
                                    <h3 className="font-black text-sm uppercase italic tracking-tighter mb-8 text-slate-400 underline decoration-slate-200 underline-offset-8">Predictive Inflow Model</h3>
                                    <div className="flex-1">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <AreaChart data={rateSeries}>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                                <XAxis dataKey="t" hide />
                                                <YAxis stroke="#94a3b8" fontSize={9} fontStyle="italic" fontWeight="700" axisLine={false} tickLine={false} />
                                                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05)' }} />
                                                <Area
                                                    type="monotone"
                                                    dataKey="rate"
                                                    stroke={isHighFlowMode ? "#dc2626" : "#0f172a"}
                                                    strokeWidth={3}
                                                    fill={isHighFlowMode ? "#dc2626" : "#0f172a"}
                                                    fillOpacity={0.03}
                                                />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                                <div className="data-card flex flex-col">
                                    <h3 className="font-black text-sm uppercase italic tracking-tighter mb-8 text-slate-400 underline decoration-slate-200 underline-offset-8">Sector Priorities</h3>
                                    <div className="space-y-6 flex-1">
                                        {[...zones].sort((a, b) => b.occupancy - a.occupancy).map((z, i) => (
                                            <div key={z.name} className="flex items-center justify-between group">
                                                <div className="flex items-center gap-4">
                                                    <span className={`text-[9px] font-black font-sans ${z.risk === 'critical' ? 'text-red-500' : 'text-slate-300'}`}>0{i + 1}</span>
                                                    <span className="text-sm font-bold text-slate-700 group-hover:text-slate-900 transition-colors uppercase tracking-tight">{z.name}</span>
                                                </div>
                                                <div className="text-right">
                                                    <p className={`text-sm font-black tabular-nums ${z.risk === 'critical' ? 'text-red-600' : 'text-slate-900'}`}>{z.occupancy}</p>
                                                    <p className={`text-[8px] font-black uppercase tracking-widest ${z.risk === 'critical' ? 'text-red-400' : 'text-slate-400'}`}>{z.risk}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="mt-6 pt-6 border-t border-slate-100">
                                        <button className="w-full py-2 bg-slate-900 text-white rounded-lg text-[9px] font-black uppercase tracking-[0.2em] shadow-lg shadow-slate-200">Export Deployment Log</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeView === "logistics" && (
                        <div className="grid grid-cols-2 gap-8">
                            <div className="data-card flex flex-col h-full">
                                <h3 className="font-black text-sm uppercase italic mb-8 text-slate-400">Tactical Recommendations</h3>
                                <div className="space-y-4 flex-1">
                                    {zones.map(z => (
                                        <div key={z.name} className={`p-5 rounded-xl border-l-[6px] flex justify-between items-center transition-all bg-white ${z.risk === 'critical' ? 'border-red-600 shadow-xl shadow-red-50' : 'border-slate-100 shadow-sm'}`}>
                                            <div>
                                                <p className="text-sm font-black uppercase tracking-tighter text-slate-800">{z.name}</p>
                                                <p className="text-[10px] font-bold text-slate-400 tracking-wide uppercase italic">Level: {z.risk}</p>
                                            </div>
                                            <div className="flex flex-wrap gap-2 justify-end max-w-[200px]">
                                                {z.actions.map(a => (
                                                    <span key={a} className={`text-[9px] font-black px-2 py-1 rounded-md uppercase tracking-wider ${z.risk === 'critical' ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                                                        {a}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className={`data-card flex flex-col justify-between overflow-hidden relative transition-all duration-700 ${isHighFlowMode ? 'bg-red-600' : 'bg-slate-900'} text-white shadow-2xl shadow-slate-900/40`}>
                                <div className="relative z-10 space-y-8">
                                    <div>
                                        <span className="text-[10px] font-black uppercase tracking-[0.4em] opacity-40">System Node 01</span>
                                        <h3 className="text-2xl font-black italic uppercase tracking-tighter mt-1">Operational Core</h3>
                                    </div>
                                    <div className="bg-white/5 border border-white/10 p-6 rounded-2xl backdrop-blur-md">
                                        <p className="text-sm font-bold leading-relaxed mb-4 italic">
                                            {isHighFlowMode
                                                ? "URGENT PROTOCOL: Detecting critical inflow surge at Nyayo Perimeter Gates. Deploy Guard Surge Core to North Gate immediately. Halt ticketing at South Gate to equalize pit pressure."
                                                : "CORE STABLE: System is within nominal load variance. Monitor VIP zones for localized bottlenecks. No manual deployment necessary at this time."
                                            }
                                        </p>
                                        <div className="flex items-center gap-4 pt-4 border-t border-white/10 mt-4">
                                            <div className="h-2 w-2 bg-emerald-400 rounded-full animate-pulse" />
                                            <span className="text-[9px] font-black uppercase tracking-widest opacity-60">AI Intelligence Active</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="pt-10 flex gap-4 relative z-10">
                                    <button className={`flex-1 py-4 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all shadow-xl hover:scale-[1.02] ${isHighFlowMode ? 'bg-white text-red-600 shadow-red-900/20' : 'bg-white text-slate-900 shadow-slate-900/20'}`}>Global Broadcast</button>
                                    <button className="flex-1 py-4 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] bg-transparent border border-white/20 hover:bg-white/5 transition-colors">Request Support</button>
                                </div>
                                {isHighFlowMode && (
                                    <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }} transition={{ repeat: Infinity, duration: 3 }}
                                        className="absolute -right-20 -top-20 w-96 h-96 bg-white rounded-full blur-[100px] pointer-events-none"
                                    />
                                )}
                            </div>
                        </div>
                    )}

                    {activeView === "sectors" && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {filteredZones.map(z => (
                                <motion.div
                                    key={z.name} layout
                                    className={`data-card transition-all border-b-[8px] ${z.risk === 'critical' ? 'border-b-red-600 bg-red-50/30' : 'border-b-slate-100 hover:border-b-slate-300'}`}
                                >
                                    <div className="flex justify-between items-start mb-10">
                                        <div>
                                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1 block">ZONE NAME</span>
                                            <h4 className="font-black text-xl uppercase tracking-tighter italic">{z.name}</h4>
                                        </div>
                                        <span className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-sm ${z.risk === 'critical' ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                                            {z.risk}
                                        </span>
                                    </div>
                                    <div className="space-y-4 mb-10">
                                        <div className="flex justify-between text-[10px] font-black tracking-widest uppercase italic">
                                            <span className="text-slate-400">Current Density</span>
                                            <span className={z.risk === 'critical' ? 'text-red-600' : 'text-slate-900'}>{Math.round((z.occupancy / z.capacity) * 100)}%</span>
                                        </div>
                                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden p-[2px]">
                                            <motion.div animate={{ width: `${(z.occupancy / z.capacity) * 100}%` }}
                                                className={`h-full rounded-full transition-colors ${z.risk === 'critical' ? 'bg-red-600' : 'bg-slate-900 shadow-[0_0_10px_rgba(0,0,0,0.1)]'}`}
                                            />
                                        </div>
                                    </div>
                                    <div className={`p-6 rounded-2xl flex items-center justify-between ${z.risk === 'critical' ? 'bg-red-600 text-white shadow-2xl shadow-red-200' : 'bg-slate-50 border border-slate-100 shadow-inner'}`}>
                                        <div>
                                            <p className={`text-[9px] font-black uppercase tracking-[0.2em] mb-1 ${z.risk === 'critical' ? 'text-white/60' : 'text-slate-400'}`}>Time to Unsafe</p>
                                            <p className="text-3xl font-black tabular-nums tracking-tighter italic">{z.minutesToUnsafe}<span className="text-sm ml-1 uppercase">min</span></p>
                                        </div>
                                        {z.risk !== 'safe' && (
                                            <div className="animate-bounce p-3 bg-white/20 rounded-full">
                                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}

                    {activeView === "analytics" && (
                        <div className="space-y-8">
                            <div className="data-card h-[600px] flex flex-col group">
                                <div className="flex justify-between items-center mb-12">
                                    <div>
                                        <h3 className="font-black text-2xl uppercase italic tracking-tighter">Load Topology</h3>
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Cross-sector utilization distribution</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <div className="h-3 w-3 bg-slate-900 rounded-sm" />
                                        <div className="h-3 w-3 bg-red-600 rounded-sm" />
                                    </div>
                                </div>
                                <div className="flex-1">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={zones} margin={{ bottom: 20 }}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                            <XAxis dataKey="name" fontSize={10} fontStyle="italic" fontWeight="900" axisLine={false} tickLine={false} />
                                            <YAxis hide />
                                            <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 50px rgba(0,0,0,0.1)' }} />
                                            <Bar dataKey="occupancy" radius={[6, 6, 0, 0]} barSize={50}>
                                                {zones.map((z, i) => (
                                                    <Cell key={i} fill={z.risk === 'critical' ? '#dc2626' : '#0f172a'} />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeView === "settings" && (
                        <div className="max-w-2xl mx-auto space-y-8 pt-10">
                            <div className="data-card p-10 space-y-10">
                                <div className="border-b border-slate-100 pb-8">
                                    <h3 className="font-black text-2xl uppercase italic tracking-tighter">System Engine Settings</h3>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] mt-2">v4.2.0-PRO-TERMINAL</p>
                                </div>
                                <div className="space-y-8">
                                    <div className="flex justify-between items-center">
                                        <div className="space-y-1">
                                            <p className="text-sm font-black uppercase tracking-tight">Core Simulation Velocity</p>
                                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Signal processing interval</p>
                                        </div>
                                        <div className="bg-slate-50 px-6 py-3 rounded-2xl border border-slate-100 font-black text-slate-900 tracking-tighter italic">
                                            {TICK_MS}<span className="text-[10px] ml-1 uppercase opacity-40">ms</span>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <div className="space-y-1">
                                            <p className="text-sm font-black uppercase tracking-tight">Breach Threshold Alpha</p>
                                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Unsafe occupancy trigger point</p>
                                        </div>
                                        <div className="bg-slate-50 px-6 py-3 rounded-2xl border border-slate-100 font-black text-slate-900 tracking-tighter italic">
                                            85<span className="text-[10px] ml-1 uppercase opacity-40">%</span>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <div className="space-y-1">
                                            <p className="text-sm font-black uppercase tracking-tight">Predictive Logic Node</p>
                                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Signal smoothing algorithm</p>
                                        </div>
                                        <div className="bg-emerald-50 px-6 py-3 rounded-2xl border border-emerald-100 font-black text-emerald-600 tracking-[0.2em] italic text-[10px] uppercase">
                                            Monotone Cubic
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-col gap-4">
                                <button className="w-full bg-slate-100 text-slate-400 font-black py-5 rounded-2xl uppercase tracking-[0.2em] text-[10px] cursor-not-allowed">Reset Deployment History</button>
                                <button className="w-full bg-red-600 text-white font-black py-6 rounded-2xl uppercase tracking-[0.3em] shadow-2xl shadow-red-300 hover:bg-red-700 transition-all hover:scale-[1.01] active:scale-95 flex items-center justify-center gap-4">
                                    <span className="h-2 w-2 bg-white rounded-full animate-ping" />
                                    Critical System Halt
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

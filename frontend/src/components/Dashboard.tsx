"use client";

import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import { Activity, AlertTriangle, CheckCircle, Database, ShieldAlert, Wifi } from "lucide-react";

// Mock Data Generator for Vercel deployment (since backend won't be always on)
const generateMockMetrics = () => {
  return Array.from({ length: 20 }).map((_, i) => ({
    time: new Date(Date.now() - (20 - i) * 1000).toLocaleTimeString("en-US", { hour12: false }),
    volume: Math.floor(Math.random() * 50) + 10,
    amount: Math.floor(Math.random() * 20000) + 5000,
  }));
};

const getMockAlerts = () => [
  { id: "TX-9912", user: "user_45", amount: 15320.5, reason: "Amount exceeds threshold", time: "Just now" },
  { id: "TX-8834", user: "user_112", amount: 12050.0, reason: "Amount exceeds threshold", time: "2 min ago" },
  { id: "TX-7721", user: "user_890", amount: 18400.75, reason: "High-velocity anomaly", time: "15 min ago" },
];

export default function Dashboard() {
  const [metrics, setMetrics] = useState(generateMockMetrics());
  const [alerts, setAlerts] = useState(getMockAlerts());
  const [isConnected, setIsConnected] = useState(true);

  // Simulate Real-Time Stream Updates
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics((prev) => {
        const newData = [...prev.slice(1)];
        const lastVol = prev[prev.length - 1].volume;
        newData.push({
          time: new Date().toLocaleTimeString("en-US", { hour12: false }),
          volume: Math.max(10, lastVol + (Math.floor(Math.random() * 20) - 10)),
          amount: Math.floor(Math.random() * 25000) + 5000,
        });
        return newData;
      });

      // Occasional random alert
      if (Math.random() > 0.85) {
        setAlerts((prev) => {
          const newAlert = {
            id: `TX-${Math.floor(Math.random() * 10000)}`,
            user: `user_${Math.floor(Math.random() * 1000)}`,
            amount: Math.floor(Math.random() * 15000) + 10000,
            reason: "Amount exceeds threshold",
            time: "Just now",
          };
          return [newAlert, ...prev.slice(0, 4)];
        });
      }
    }, 2000); // update every 2 seconds

    return () => clearInterval(interval);
  }, []);

  const totalVolume = metrics[metrics.length - 1].volume;
  const totalAmount = metrics[metrics.length - 1].amount;

  return (
    <div className="flex flex-col gap-6">
      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-card glass-card-hover p-5 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400 font-medium">System Status</p>
            <div className="flex items-center gap-2 mt-1">
              <div className="h-2.5 w-2.5 rounded-full bg-cyan-400 animate-pulse glow-box"></div>
              <h3 className="text-xl font-bold text-cyan-400 glow-text">Live Streaming</h3>
            </div>
          </div>
          <div className="p-3 bg-cyan-500/20 rounded-lg border border-cyan-500/30">
            <Wifi className="w-6 h-6 text-cyan-400" />
          </div>
        </div>

        <div className="glass-card glass-card-hover p-5 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400 font-medium">TPS (Windowed)</p>
            <h3 className="text-2xl font-bold text-fuchsia-400 glow-text">{totalVolume} / sec</h3>
          </div>
          <div className="p-3 bg-fuchsia-500/20 rounded-lg border border-fuchsia-500/30">
            <Activity className="w-6 h-6 text-fuchsia-400" />
          </div>
        </div>

        <div className="glass-card glass-card-hover p-5 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400 font-medium">Processed Amount</p>
            <h3 className="text-2xl font-bold text-purple-400">
              ${totalAmount.toLocaleString()}
            </h3>
          </div>
          <div className="p-3 bg-purple-500/10 rounded-lg">
            <Database className="w-6 h-6 text-purple-500" />
          </div>
        </div>

        <div className="glass-card glass-card-hover p-5 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400 font-medium">Fraud Detected</p>
            <h3 className="text-2xl font-bold text-rose-500 glow-text">{alerts.length}</h3>
          </div>
          <div className="p-3 bg-rose-500/20 rounded-lg border border-rose-500/30">
            <ShieldAlert className="w-6 h-6 text-rose-500" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 glass-card p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold flex items-center gap-2 text-white">
              <Activity className="w-5 h-5 text-fuchsia-400" />
              Real-Time Transaction Volume
            </h2>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics}>
                <defs>
                  <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#d946ef" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="#d946ef" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#64748b" fontSize={12} tickMargin={10} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: "rgba(10, 5, 30, 0.9)", border: "1px solid #d946ef", borderRadius: "8px", boxShadow: "0 0 15px rgba(217, 70, 239, 0.4)" }}
                  itemStyle={{ color: "#e2e8f0" }}
                />
                <Area type="monotone" dataKey="volume" stroke="#00f0ff" strokeWidth={3} fillOpacity={1} fill="url(#colorVolume)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Fraud Alerts Feed */}
        <div className="glass-card p-6 flex flex-col h-full">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold flex items-center gap-2 text-rose-500 glow-text">
              <AlertTriangle className="w-5 h-5 text-rose-500" />
              Live Fraud Alerts
            </h2>
            <span className="text-xs bg-rose-500/20 border border-rose-500/50 px-2 py-1 rounded text-rose-400 font-bold animate-pulse glow-box">
              STREAMING
            </span>
          </div>

          <div className="flex-1 overflow-y-auto pr-2 space-y-3">
            {alerts.map((alert, idx) => (
              <div key={`${alert.id}-${idx}`} className="bg-[#0f0a1c] p-3 rounded-lg border border-rose-500/50 flex justify-between items-start animate-fade-in hover:shadow-[0_0_15px_rgba(244,63,94,0.3)] transition-shadow">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-cyan-400">{alert.id}</span>
                    <span className="text-xs text-rose-400 font-bold px-2 py-0.5 bg-rose-500/20 rounded">{alert.user}</span>
                  </div>
                  <p className="text-sm font-bold text-white mt-1">${alert.amount.toLocaleString()}</p>
                  <p className="text-xs text-slate-400 mt-1">{alert.reason}</p>
                </div>
                <span className="text-xs font-mono text-slate-500">{alert.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

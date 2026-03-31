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
              <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
              <h3 className="text-xl font-bold text-emerald-400">Live Streaming</h3>
            </div>
          </div>
          <div className="p-3 bg-emerald-500/10 rounded-lg">
            <Wifi className="w-6 h-6 text-emerald-500" />
          </div>
        </div>

        <div className="glass-card glass-card-hover p-5 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400 font-medium">TPS (Windowed)</p>
            <h3 className="text-2xl font-bold text-blue-400">{totalVolume} / sec</h3>
          </div>
          <div className="p-3 bg-blue-500/10 rounded-lg">
            <Activity className="w-6 h-6 text-blue-500" />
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
            <h3 className="text-2xl font-bold text-red-400">{alerts.length}</h3>
          </div>
          <div className="p-3 bg-red-500/10 rounded-lg">
            <ShieldAlert className="w-6 h-6 text-red-500" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 glass-card p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-500" />
              Real-Time Transaction Volume
            </h2>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics}>
                <defs>
                  <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#64748b" fontSize={12} tickMargin={10} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #334155", borderRadius: "8px" }}
                  itemStyle={{ color: "#e2e8f0" }}
                />
                <Area type="monotone" dataKey="volume" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorVolume)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Fraud Alerts Feed */}
        <div className="glass-card p-6 flex flex-col h-full">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold flex items-center gap-2 text-red-400">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              Live Fraud Alerts
            </h2>
            <span className="text-xs bg-red-500/20 text-red-400 px-2 py-1 rounded text-red-500 font-bold animate-pulse">
              STREAMING
            </span>
          </div>

          <div className="flex-1 overflow-y-auto pr-2 space-y-3">
            {alerts.map((alert, idx) => (
              <div key={`${alert.id}-${idx}`} className="bg-slate-800/50 p-3 rounded-lg border border-red-500/30 flex justify-between items-start animate-fade-in">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-slate-400">{alert.id}</span>
                    <span className="text-xs text-red-400 font-bold px-2 py-0.5 bg-red-500/10 rounded">{alert.user}</span>
                  </div>
                  <p className="text-sm font-medium mt-1">${alert.amount.toLocaleString()}</p>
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

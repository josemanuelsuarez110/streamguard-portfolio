"use client";

import { Box, Code, Database, Server, Settings, Zap } from "lucide-react";

export default function Architecture() {
  return (
    <div className="glass-card p-6 mt-6">
      <h2 className="text-xl font-bold flex items-center gap-2 mb-6 text-white pb-4 border-b border-white/10">
        <Settings className="w-5 h-5 text-purple-500" />
        Real-Time Streaming Architecture
      </h2>

      <div className="relative">
        <div className="absolute inset-0 top-1/2 w-full h-1 bg-gradient-to-r from-blue-500 via-emerald-500 to-purple-500 -z-10 opacity-30 transform -translate-y-1/2 rounded-full"></div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative z-10">
          
          {/* Phase 1: Ingestion */}
          <div className="flex flex-col items-center">
            <div className="w-20 h-20 rounded-full bg-slate-900 border border-blue-500/50 flex items-center justify-center glow-box mb-4 hover:scale-110 transition-transform cursor-pointer">
              <Box className="w-10 h-10 text-blue-500" />
            </div>
            <h3 className="font-bold text-blue-400">1. Producers</h3>
            <p className="text-sm text-center text-slate-400 mt-2">
              Python scripts simulating live financial transactions (E-commerce / POS).
            </p>
          </div>

          {/* Phase 2: Broker */}
          <div className="flex flex-col items-center">
            <div className="w-20 h-20 rounded-full bg-slate-900 border border-emerald-500/50 flex items-center justify-center glow-box mb-4 hover:scale-110 transition-transform cursor-pointer">
              <Zap className="w-10 h-10 text-emerald-500" />
            </div>
            <h3 className="font-bold text-emerald-400">2. Apache Kafka</h3>
            <p className="text-sm text-center text-slate-400 mt-2">
              Distributed message broker. Topic: <code className="text-xs bg-black/50 p-1 rounded text-emerald-300">transactions_raw</code>
            </p>
          </div>

          {/* Phase 3: Processing */}
          <div className="flex flex-col items-center">
            <div className="w-20 h-20 rounded-full bg-slate-900 border border-amber-500/50 flex items-center justify-center glow-box mb-4 hover:scale-110 transition-transform cursor-pointer">
              <Server className="w-10 h-10 text-amber-500" />
            </div>
            <h3 className="font-bold text-amber-400">3. Spark Streaming</h3>
            <p className="text-sm text-center text-slate-400 mt-2">
              Stateful processing, windowing, and anomaly detection models.
            </p>
          </div>

          {/* Phase 4: Storage / Serving */}
          <div className="flex flex-col items-center">
            <div className="w-20 h-20 rounded-full bg-slate-900 border border-purple-500/50 flex items-center justify-center glow-box mb-4 hover:scale-110 transition-transform cursor-pointer">
              <Database className="w-10 h-10 text-purple-500" />
            </div>
            <h3 className="font-bold text-purple-400">4. PostgreSQL</h3>
            <p className="text-sm text-center text-slate-400 mt-2">
              Serving layer for <code className="text-xs bg-black/50 p-1 rounded text-purple-300">transaction_metrics</code> & <code className="text-xs bg-black/50 p-1 rounded text-red-300">fraud_alerts</code>
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 bg-slate-900/50 p-4 rounded-lg border border-slate-700">
        <h4 className="font-bold text-slate-300 text-sm mb-2 flex items-center gap-2">
          <Code className="w-4 h-4 text-emerald-500" /> Orchestration
        </h4>
        <p className="text-sm text-slate-400">
          The entire pipeline is orchestrated by <strong>Apache Airflow</strong>. DAGs monitor data freshness constraints, scale Spark executors conditionally, and run batch historical re-processing aggregations daily.
        </p>
      </div>
    </div>
  );
}

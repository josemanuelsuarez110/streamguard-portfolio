import Dashboard from "@/components/Dashboard";
import Architecture from "@/components/Architecture";

export default function Home() {
  return (
    <main className="min-h-screen p-8 lg:p-12 max-w-7xl mx-auto">
      <header className="mb-10 text-center flex flex-col items-center justify-center">
        <div className="inline-block p-1 px-3 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold tracking-widest mb-4">
          DATA ENGINEERING PORTFOLIO
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-purple-500 glow-text">
          StreamGuard Real-Time Platform
        </h1>
        <p className="text-slate-400 text-sm md:text-base max-w-2xl text-center">
          An end-to-end streaming data pipeline detecting financial fraud in real-time. Built with 
          <span className="text-slate-200"> Apache Kafka</span>, 
          <span className="text-slate-200"> Apache Spark</span>, and 
          <span className="text-slate-200"> Airflow</span>.
        </p>
      </header>

      <Dashboard />
      <Architecture />
      
      <footer className="mt-16 pt-8 border-t border-slate-800 text-center text-slate-500 text-sm flex items-center justify-between">
        <p>Built for production-grade streaming analytics.</p>
        <p>Apache Kafka • PySpark • Next.js • TailwindCSS</p>
      </footer>
    </main>
  );
}

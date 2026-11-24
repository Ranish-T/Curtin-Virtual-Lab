import { 
  GraduationCap, 
  Cpu, 
  Layers, 
  BookOpen, 
  CheckCircle2, 
  Terminal,
  Activity
} from 'lucide-react';

export default function App() {
  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-800 overflow-hidden">
      {/* Curtin LMS Left Global Navigation */}
      <aside className="w-20 md:w-24 bg-curtin-dark text-slate-300 flex flex-col items-center py-4 select-none flex-shrink-0 z-30 shadow-xl">
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-curtin-gold to-curtin-gold-dark flex items-center justify-center shadow-lg border border-amber-300/40">
            <span className="font-extrabold text-slate-950 text-xl tracking-tighter">C<span className="text-xs font-black">U</span></span>
          </div>
          <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest mt-1">Curtin</span>
        </div>

        <nav className="flex-1 w-full space-y-1.5 px-1.5 text-center">
          <div className="py-2 px-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800/60 transition cursor-pointer flex flex-col items-center">
            <GraduationCap className="w-5 h-5 mb-1" />
            <span className="text-[10px] font-medium leading-none">Account</span>
          </div>

          <div className="py-2 px-1 rounded-md bg-white text-curtin-burgundy shadow relative flex flex-col items-center font-bold">
            <div className="absolute left-0 top-1 bottom-1 w-1 bg-curtin-gold rounded-r"></div>
            <Layers className="w-5 h-5 mb-1 text-curtin-burgundy" />
            <span className="text-[10px] leading-none">Dashboard</span>
          </div>

          <div className="py-2 px-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800/60 transition cursor-pointer flex flex-col items-center">
            <BookOpen className="w-5 h-5 mb-1" />
            <span className="text-[10px] font-medium leading-none">Courses</span>
          </div>

          <div className="py-2 px-1 rounded-md text-amber-300 hover:text-amber-200 bg-amber-500/10 border border-amber-500/30 transition cursor-pointer flex flex-col items-center">
            <Cpu className="w-5 h-5 mb-1 text-amber-400" />
            <span className="text-[9px] font-bold leading-tight">Virtual Lab</span>
          </div>
        </nav>
      </aside>

      {/* Main Body */}
      <div className="flex-1 flex overflow-hidden">
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-6xl mx-auto space-y-6">
            
            {/* Header */}
            <div className="border-b border-slate-200 pb-4 flex items-center justify-between">
              <div>
                <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Curtin Interactive Virtual Laboratory
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                  ICTE5005 – Industrial Automation and Robotics &bull; Foundation Setup (Phase 1 Verified)
                </p>
              </div>
              <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Runtime Online
              </span>
            </div>

            {/* Architecture Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
                <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-center mb-3">
                  <Terminal className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 text-sm">Vite & React 18 Engine</h3>
                <p className="text-xs text-slate-600 mt-1">
                  High-speed modular presentation layer configured with TypeScript and Tailwind CSS.
                </p>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
                <div className="w-10 h-10 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-800 flex items-center justify-center mb-3">
                  <Cpu className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 text-sm">AVR8js Worker Workspace</h3>
                <p className="text-xs text-slate-600 mt-1">
                  Dedicated Web Worker architecture prepared for cycle-accurate ATmega328P simulation.
                </p>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
                <div className="w-10 h-10 rounded-lg bg-rose-50 border border-rose-200 text-curtin-burgundy flex items-center justify-center mb-3">
                  <Activity className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 text-sm">Equipotential Netlist</h3>
                <p className="text-xs text-slate-600 mt-1">
                  Graph-based Disjoint-Set solver prepared for breadboard and jumper wire connections.
                </p>
              </div>
            </div>

            {/* ICTE5005 Course Preview Card */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="h-32 bg-gradient-to-r from-curtin-burgundy via-curtin-burgundy-dark to-curtin-dark p-6 flex flex-col justify-between text-white relative">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-curtin-gold text-slate-950 uppercase tracking-wider">
                    Core Engineering Unit
                  </span>
                  <span className="text-xs font-mono text-amber-200">Semester 1, 2026</span>
                </div>
                <div>
                  <span className="text-xs font-semibold text-amber-300">ICTE5005</span>
                  <h2 className="text-lg font-bold">Industrial Automation and Robotics</h2>
                </div>
              </div>

              <div className="p-6">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                  Curriculum Practical Modules:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {[
                    { no: '01', title: 'Digital I/O & PWM', stat: 'Ready' },
                    { no: '02', title: 'HC-SR04 Ultrasonic', stat: 'Scheduled' },
                    { no: '03', title: 'SG90 Servo Control', stat: 'Scheduled' },
                    { no: '04', title: 'MPU-6050 I2C Telemetry', stat: 'Scheduled' },
                    { no: '05', title: 'Integrated Auto Cell', stat: 'Scheduled' },
                  ].map((exp) => (
                    <div key={exp.no} className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                      <div className="flex items-center justify-between text-slate-400 font-mono mb-1">
                        <span>EXP {exp.no}</span>
                        <span className="text-[10px] text-emerald-600 font-semibold">{exp.stat}</span>
                      </div>
                      <div className="font-bold text-slate-800 line-clamp-1">{exp.title}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </main>

        {/* Right To-Do Drawer Preview */}
        <aside className="w-72 border-l border-slate-200 bg-white p-5 hidden xl:block">
          <h3 className="font-bold text-slate-900 text-sm mb-4">Phase 1 Status</h3>
          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Runtime Initialized</span>
                <span className="text-emerald-700">Node.js LTS v20.18.0 & npm 10.8.2</span>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Vite & Tailwind Configured</span>
                <span>Typechecked and ready for Phase 2</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from "react";
import { 
  Users, 
  Calendar, 
  FileText, 
  Shield, 
  Plus, 
  Search, 
  ChevronRight, 
  AlertTriangle, 
  Clock,
  LogOut,
  Sparkles,
  Bell,
  Settings,
  Menu,
  Home,
  Camera,
  Monitor,
  LayoutGrid,
  Send,
  Lock,
  CreditCard,
  FileUp,
  Heart,
  Activity,
  UserCheck,
  PhoneCall,
  BrainCircuit,
  TrendingUp,
  Download
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "./lib/utils";
import { 
  Patient, 
  Note, 
  User, 
  Appointment, 
  Transaction, 
  ClinicalDocument, 
  Role,
  AuditLog
} from "./types";
import { 
  analyzeClinicalNote, 
  generateClinicalSummary 
} from "./services/gemini";
import { 
  MOCK_PATIENTS, 
  MOCK_APPOINTMENTS, 
  MOCK_TRANSACTIONS, 
  MOCK_DOCUMENTS, 
  MOCK_NOTES,
  MOCK_AUDIT_LOGS
} from "./mockData";

const MOCK_USER: User = {
  id: "u1",
  name: "Dra. Elena Valenzuela",
  role: "Especialista",
  email: "elena@consultorio.com"
};

export default function App() {
  const [user, setUser] = useState<User>(MOCK_USER);
  const [patients, setPatients] = useState<Patient[]>(MOCK_PATIENTS);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [notes, setNotes] = useState<Note[]>(MOCK_NOTES);
  const [appointments, setAppointments] = useState<Appointment[]>(MOCK_APPOINTMENTS);
  const [transactions, setTransactions] = useState<Transaction[]>(MOCK_TRANSACTIONS);
  const [documents, setDocuments] = useState<ClinicalDocument[]>(MOCK_DOCUMENTS);
  
  const [activeTab, setActiveTab] = useState("home");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [rawNote, setRawNote] = useState("");
  const [summary, setSummary] = useState<string | null>(null);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallPopup, setShowInstallPopup] = useState(false);

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallPopup(true);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
    }
    setDeferredPrompt(null);
    setShowInstallPopup(false);
  };

  const toggleRole = () => {
    setUser(prev => {
      const newRole: Role = prev.role === "Especialista" ? "Asistente" : "Especialista";
      const newName = newRole === "Especialista" ? "Dra. Elena Valenzuela" : "Asistente Administrativo";
      
      // Reset tab if current tab is not allowed for the new role
      if (newRole === "Asistente" && (activeTab === "monitor" || activeTab === "shield")) {
        setActiveTab("home");
      }
      
      return {
        ...prev,
        role: newRole,
        name: newName
      };
    });
    setSelectedPatient(null);
    setSummary(null);
  };

  const handleAnalyzeNote = async () => {
    if (!rawNote || !selectedPatient) return;
    setIsAnalyzing(true);
    try {
      const analysis = await analyzeClinicalNote(rawNote);
      const formattedContent = `S: ${analysis.soap.s}\nO: ${analysis.soap.o}\nA: ${analysis.soap.a}\nP: ${analysis.soap.p}\n\n[ANÁLISIS IA]\nRiesgo: ${analysis.riskLevel}\nSentimiento: ${analysis.sentiment}\nKeywords: ${analysis.keywords?.join(", ")}`;
      
      const newNote: Note = {
        id: `n${Date.now()}`,
        patientId: selectedPatient.id,
        date: new Date().toISOString().split('T')[0],
        content: formattedContent,
        author: user.name,
        type: "SOAP",
        sentiment: analysis.sentiment,
        keywords: analysis.keywords
      };
      
      setNotes([newNote, ...notes]);
      setRawNote("");
      
      // Update patient risk level if needed
      if (analysis.riskLevel === "Alto") {
        setPatients(prev => prev.map(p => p.id === selectedPatient.id ? { ...p, status: "En Riesgo", riskLevel: "Alto" } : p));
      }
    } catch (error) {
      console.error("Error analyzing note:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGenerateSummary = async () => {
    if (!selectedPatient) return;
    setIsGeneratingSummary(true);
    try {
      const patientNotes = notes.filter(n => n.patientId === selectedPatient.id);
      const result = await generateClinicalSummary(patientNotes);
      setSummary(result);
    } catch (error) {
      console.error("Error generating summary:", error);
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const renderHome = () => (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left Column: Welcome & Stats */}
      <div className="lg:col-span-5 space-y-8">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="gradient-card p-8 relative overflow-hidden h-48 flex flex-col justify-center"
        >
          <div className="relative z-10">
            <h2 className="text-3xl font-bold mb-2">Welcome home, {user.name.split(' ')[1]}!</h2>
            <p className="text-white/80 text-xs max-w-xs leading-relaxed">
              {user.role === "Especialista" 
                ? "Tienes 4 pacientes programados para hoy y 2 notas pendientes de revisión clínica."
                : "Gestión de agenda activa. 3 nuevos registros de pacientes pendientes."}
            </p>
          </div>
          <div className="absolute right-8 top-1/2 -translate-y-1/2 w-24 h-24 bg-white/20 rounded-full backdrop-blur-xl flex items-center justify-center">
             <Users className="text-white" size={40} />
          </div>
        </motion.div>

        <div className="glass-widget p-6">
          <h3 className="text-sm font-bold uppercase tracking-widest mb-4 opacity-70">Pacientes Recientes</h3>
          <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
            {patients.map((p) => (
              <button 
                key={p.id} 
                onClick={() => { setSelectedPatient(p); setActiveTab("users"); }}
                className="flex-shrink-0 flex flex-col items-center gap-2 group"
              >
                <div className={cn(
                  "w-14 h-14 rounded-full flex items-center justify-center border-2 transition-all relative",
                  p.status === "En Riesgo" ? "border-red-500 bg-red-50" : "border-nav-bg/10 bg-white"
                )}>
                  <Users size={20} className={p.status === "En Riesgo" ? "text-red-500" : "text-nav-bg/40"} />
                  {p.status === "En Riesgo" && user.role === "Especialista" && (
                    <div className="absolute -top-1 -right-1 bg-red-500 text-white p-1 rounded-full">
                      <AlertTriangle size={8} />
                    </div>
                  )}
                </div>
                <span className="text-[10px] font-bold uppercase opacity-60">{p.name.split(' ')[0]}</span>
              </button>
            ))}
            <button className="flex-shrink-0 flex flex-col items-center gap-2">
              <div className="w-14 h-14 rounded-full border-2 border-dashed border-nav-bg/20 flex items-center justify-center text-nav-bg/40">
                <Plus size={20} />
              </div>
              <span className="text-[10px] font-bold uppercase opacity-60">Add</span>
            </button>
          </div>
        </div>

        <div className="glass-widget p-6 h-64 flex flex-col">
           <h3 className="text-sm font-bold uppercase tracking-widest mb-4 opacity-70">Actividad Semanal</h3>
           <div className="flex-1 flex items-end justify-around gap-2 px-4">
              {[40, 25, 60, 45, 35].map((h, i) => (
                <div key={i} className="w-full max-w-[40px] bg-gradient-to-t from-nav-bg to-accent-pink rounded-t-lg" style={{ height: `${h}%` }} />
              ))}
           </div>
           <div className="flex justify-around mt-4 text-[10px] font-bold opacity-40 uppercase">
              <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span>
           </div>
        </div>
      </div>

      {/* Right Column: Shortcuts & Agenda */}
      <div className="lg:col-span-7 space-y-8">
        <div className="glass-widget p-8">
          <h3 className="text-xl font-bold mb-8">Shortcuts</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <ShortcutItem icon={<Sparkles />} label="IA SOAP" />
            <ShortcutItem icon={<Calendar />} label="Agenda" />
            <ShortcutItem icon={<Shield />} label="Seguridad" />
            <ShortcutItem icon={<FileText />} label="Reportes" />
            <ShortcutItem icon={<Plus />} label="Nuevo" />
            <ShortcutItem icon={<CreditCard />} label="Cobros" />
            <ShortcutItem icon={<FileUp />} label="Labs" />
            <ShortcutItem icon={<Heart />} label="Receta" />
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-bold px-2">Agenda Inteligente</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {appointments.map(app => (
              <div key={app.id} className="bg-white p-6 rounded-[2rem] border border-nav-bg/5 shadow-sm hover:shadow-md transition-all cursor-pointer group">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-bold text-nav-bg">{app.patientName}</h4>
                  <span className={cn(
                    "text-[8px] font-bold uppercase tracking-widest px-2 py-1 rounded-full",
                    app.type === "Emergencia" ? "bg-red-500/10 text-red-500" : 
                    app.type === "Primera Vez" ? "bg-green-500/10 text-green-500" : "bg-nav-bg/5 text-nav-bg/60"
                  )}>
                    {app.type}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-nav-bg/40">
                  <Clock size={12} />
                  <span>{app.date} • {app.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderPatientDetails = () => {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
        {/* Patient List Sidebar */}
        <div className="lg:col-span-4 space-y-6 overflow-y-auto no-scrollbar pb-20">
          <div className="glass-widget p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-bold uppercase tracking-widest opacity-70">Directorio</h3>
              <button className="bg-nav-bg text-white p-2 rounded-xl hover:bg-nav-active transition-all">
                <Plus size={16} />
              </button>
            </div>
            <div className="space-y-3">
              {patients.map((p) => (
                <button 
                  key={p.id} 
                  onClick={() => setSelectedPatient(p)}
                  className={cn(
                    "w-full flex items-center gap-4 p-4 rounded-[1.5rem] transition-all text-left group",
                    selectedPatient?.id === p.id ? "bg-nav-bg text-white shadow-lg" : "bg-white hover:bg-nav-bg/5"
                  )}
                >
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center border-2",
                    selectedPatient?.id === p.id ? "border-white/20 bg-white/10" : "border-nav-bg/10 bg-app-bg"
                  )}>
                    <Users size={16} className={selectedPatient?.id === p.id ? "text-white" : "text-nav-bg/40"} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold truncate">{p.name}</p>
                    <p className={cn(
                      "text-[8px] font-bold uppercase tracking-tighter",
                      selectedPatient?.id === p.id ? "text-white/60" : "text-nav-bg/40"
                    )}>{p.status} • {p.age} Años</p>
                  </div>
                  <ChevronRight size={14} className={cn(
                    "transition-transform",
                    selectedPatient?.id === p.id ? "text-white translate-x-1" : "text-nav-bg/20"
                  )} />
                </button>
              ))}
            </div>
          </div>

          {selectedPatient && (
            <div className="glass-widget p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-bold uppercase tracking-widest opacity-70">Documentos</h3>
                <button className="text-nav-active hover:scale-110 transition-transform"><Plus size={18} /></button>
              </div>
              <div className="space-y-3">
                {documents.filter(d => d.patientId === selectedPatient.id).map(doc => (
                  <div key={doc.id} className="flex items-center justify-between p-3 bg-app-bg/50 rounded-2xl group hover:bg-white transition-all">
                    <div className="flex items-center gap-3">
                      <FileText size={16} className="text-nav-bg/40" />
                      <div>
                        <p className="text-[10px] font-bold text-nav-bg truncate max-w-[120px]">{doc.name}</p>
                        <p className="text-[8px] text-nav-bg/40 uppercase">{doc.type}</p>
                      </div>
                    </div>
                    <Download size={14} className="text-nav-bg/20 group-hover:text-nav-bg cursor-pointer" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Clinical Content / Details */}
        <div className="lg:col-span-8 space-y-6 overflow-y-auto no-scrollbar pb-20">
          <AnimatePresence mode="wait">
            {!selectedPatient ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center h-[60vh] text-nav-bg/20"
              >
                <Users size={80} strokeWidth={1} />
                <p className="mt-4 font-bold uppercase tracking-widest">Selecciona un paciente para ver su expediente</p>
              </motion.div>
            ) : (
              <motion.div 
                key={selectedPatient.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                {/* Header Info */}
                <div className="glass-widget p-8 flex flex-col md:flex-row items-center gap-8">
                  <div className="w-24 h-24 bg-app-bg rounded-full flex items-center justify-center border-4 border-white shadow-sm overflow-hidden">
                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedPatient.name}`} alt="patient" />
                  </div>
                  <div className="flex-1 text-center md:text-left">
                    <h2 className="text-2xl font-bold text-nav-bg">{selectedPatient.name}</h2>
                    <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-2">
                      <InfoItem icon={<UserCheck size={14} />} label="Ocupación" value={selectedPatient.sociodemographics.occupation} />
                      <InfoItem icon={<Activity size={14} />} label="Estado Civil" value={selectedPatient.sociodemographics.maritalStatus} />
                      <InfoItem icon={<PhoneCall size={14} />} label="Emergencia" value={selectedPatient.emergencyContact.phone} />
                    </div>
                  </div>
                  <div className={cn(
                    "px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest",
                    selectedPatient.status === "En Riesgo" ? "bg-red-500 text-white" : "bg-nav-bg/5 text-nav-bg/60"
                  )}>
                    {selectedPatient.status}
                  </div>
                </div>

                {user.role === "Asistente" ? (
                  <div className="glass-widget p-12 flex flex-col items-center justify-center text-center space-y-4">
                    <div className="w-20 h-20 bg-app-bg rounded-full flex items-center justify-center text-nav-bg/20">
                      <Lock size={32} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-nav-bg">Expediente Clínico Protegido</h3>
                      <p className="text-xs text-nav-bg/40 max-w-md mt-2 uppercase tracking-widest leading-relaxed">
                        De acuerdo con la NOM-024-SSA3-2012, el acceso a notas de evolución y diagnósticos está restringido al personal clínico autorizado.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* AI Tools */}
                    <div className="flex gap-4">
                      <button 
                        onClick={handleGenerateSummary}
                        disabled={isGeneratingSummary}
                        className="flex-1 bg-white p-6 rounded-[2rem] border border-nav-bg/5 shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-3 group"
                      >
                        {isGeneratingSummary ? <Clock className="animate-spin text-nav-active" /> : <BrainCircuit className="text-nav-active group-hover:scale-110 transition-transform" />}
                        <span className="text-xs font-bold uppercase tracking-widest text-nav-bg">Generar Resumen Clínico (IA)</span>
                      </button>
                      <div className="flex-1 bg-white p-6 rounded-[2rem] border border-nav-bg/5 shadow-sm flex items-center justify-around">
                         <div className="text-center">
                            <p className="text-[8px] font-bold uppercase opacity-40">Sentimiento</p>
                            <p className="text-xs font-bold text-nav-bg">{selectedPatient.sentimentScore > 0 ? "Positivo" : "Negativo"}</p>
                         </div>
                         <div className="w-px h-8 bg-nav-bg/5" />
                         <div className="text-center">
                            <p className="text-[8px] font-bold uppercase opacity-40">Riesgo IA</p>
                            <p className={cn("text-xs font-bold", selectedPatient.riskLevel === "Alto" ? "text-red-500" : "text-green-500")}>{selectedPatient.riskLevel}</p>
                         </div>
                      </div>
                    </div>

                    {summary && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="glass-widget p-8 bg-nav-active/5 border-nav-active/20"
                      >
                        <div className="flex justify-between items-center mb-4">
                          <h4 className="text-sm font-bold text-nav-active uppercase tracking-widest">Resumen Clínico Estructurado</h4>
                          <button onClick={() => setSummary(null)} className="text-nav-active/40 hover:text-nav-active"><Plus className="rotate-45" size={18} /></button>
                        </div>
                        <p className="text-xs leading-relaxed text-nav-bg/80 italic">{summary}</p>
                      </motion.div>
                    )}

                    {/* Note Entry */}
                    <div className="relative">
                      <textarea 
                        value={rawNote}
                        onChange={(e) => setRawNote(e.target.value)}
                        placeholder="Registra la sesión... La IA estructurará en SOAP, detectará riesgos y extraerá palabras clave."
                        className="w-full bg-white border-none rounded-[2.5rem] p-8 text-sm min-h-[160px] shadow-sm focus:ring-2 focus:ring-nav-active/20 transition-all no-scrollbar"
                      />
                      <button 
                        onClick={handleAnalyzeNote}
                        disabled={isAnalyzing || !rawNote}
                        className="absolute bottom-6 right-6 bg-nav-bg text-white px-6 py-3 rounded-2xl flex items-center gap-3 hover:bg-nav-active transition-all disabled:opacity-50 shadow-xl"
                      >
                        {isAnalyzing ? <Clock className="animate-spin" size={18} /> : <Sparkles size={18} />}
                        <span className="text-[10px] font-bold uppercase tracking-widest">Procesar con IA</span>
                      </button>
                    </div>

                    {/* Timeline */}
                    <div className="space-y-4">
                      {notes.filter(n => n.patientId === selectedPatient.id).map(note => (
                        <div key={note.id} className="bg-white p-8 rounded-[2.5rem] border border-nav-bg/5 shadow-sm group relative hover:shadow-md transition-all">
                          <div className="flex justify-between items-center mb-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-app-bg flex items-center justify-center text-nav-bg/40">
                                <FileText size={14} />
                              </div>
                              <span className="text-[10px] font-bold uppercase tracking-widest text-nav-bg/60">{note.date} • {note.author}</span>
                            </div>
                            <span className="bg-nav-bg/5 px-3 py-1 rounded-full text-[8px] font-bold text-nav-bg/60 uppercase tracking-tighter">{note.type}</span>
                          </div>
                          <p className="text-xs leading-relaxed whitespace-pre-wrap text-nav-bg/80">{note.content}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  };

  const renderConfiguration = () => (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full overflow-y-auto no-scrollbar pb-20">
      {/* Settings Sidebar */}
      <div className="lg:col-span-4 space-y-6">
        <div className="glass-widget p-8 space-y-8">
          <h3 className="text-xl font-bold text-nav-bg">Configuración</h3>
          
          <div className="space-y-6">
            <div className="space-y-4">
              <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Recordatorios</p>
              <SettingToggle label="WhatsApp Automático" active={true} />
              <SettingToggle label="Email de Cortesía" active={true} />
              <SettingToggle label="SMS de Emergencia" active={false} />
            </div>

            <div className="space-y-4">
              <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Horarios de Atención</p>
              <div className="flex items-center justify-between p-4 bg-app-bg rounded-2xl">
                <span className="text-xs font-bold">Lunes - Viernes</span>
                <span className="text-[10px] font-bold text-nav-active">09:00 - 18:00</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-app-bg rounded-2xl">
                <span className="text-xs font-bold">Sábados</span>
                <span className="text-[10px] font-bold text-nav-active">10:00 - 14:00</span>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Seguridad (NOM-024)</p>
              <div className="p-4 bg-nav-bg/5 rounded-2xl border border-nav-bg/10">
                <p className="text-[10px] font-bold text-nav-bg">Encriptación AES-256</p>
                <p className="text-[8px] opacity-60 mt-1 uppercase">Activa y Auditada</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Calendar View */}
      <div className="lg:col-span-8 space-y-6">
        <div className="glass-widget p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-2xl font-bold text-nav-bg">Calendario de Citas</h3>
              <p className="text-xs font-bold opacity-40 uppercase tracking-widest">Marzo 2026</p>
            </div>
            <div className="flex gap-2">
              <button className="p-2 bg-app-bg rounded-xl text-nav-bg/40 hover:text-nav-bg"><ChevronRight className="rotate-180" size={20} /></button>
              <button className="p-2 bg-app-bg rounded-xl text-nav-bg/40 hover:text-nav-bg"><ChevronRight size={20} /></button>
            </div>
          </div>

          {/* Simple Calendar Grid */}
          <div className="grid grid-cols-7 gap-4 mb-8">
            {["Dom", "Lun", "Mar", "Mie", "Jue", "Vie", "Sab"].map(d => (
              <div key={d} className="text-center text-[10px] font-bold uppercase opacity-40">{d}</div>
            ))}
            {Array.from({ length: 31 }).map((_, i) => {
              const day = i + 1;
              const hasAppt = appointments.some(a => a.date.endsWith(`-${day < 10 ? '0' + day : day}`));
              return (
                <div 
                  key={i} 
                  className={cn(
                    "aspect-square rounded-2xl flex flex-col items-center justify-center relative transition-all cursor-pointer",
                    day === 23 ? "bg-nav-bg text-white shadow-lg" : "bg-app-bg/50 hover:bg-white",
                    hasAppt && day !== 23 && "border-2 border-nav-active/20"
                  )}
                >
                  <span className="text-xs font-bold">{day}</span>
                  {hasAppt && (
                    <div className={cn(
                      "w-1 h-1 rounded-full mt-1",
                      day === 23 ? "bg-white" : "bg-nav-active"
                    )} />
                  )}
                </div>
              );
            })}
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-widest opacity-40">Próximas Citas Hoy</h4>
            <div className="space-y-3">
              {appointments.filter(a => a.date === "2026-03-23").map(app => (
                <div key={app.id} className="flex items-center justify-between p-4 bg-white rounded-2xl border border-nav-bg/5 shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-2 h-10 rounded-full",
                      app.type === "Emergencia" ? "bg-red-500" : "bg-nav-active"
                    )} />
                    <div>
                      <p className="text-xs font-bold text-nav-bg">{app.patientName}</p>
                      <p className="text-[10px] opacity-40 uppercase">{app.time} • {app.type}</p>
                    </div>
                  </div>
                  <button className="text-[10px] font-bold text-nav-active uppercase hover:underline">Ver Expediente</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderFinance = () => (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <FinanceStat label="Ingresos Mes" value="$24,500" trend="+12%" />
        <FinanceStat label="Pendiente Cobro" value="$3,600" trend="-5%" />
        <FinanceStat label="Sesiones Totales" value="42" trend="+8%" />
      </div>
      
      <div className="glass-widget p-8">
        <h3 className="text-xl font-bold mb-8">Registro de Pagos</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-[10px] font-bold uppercase tracking-widest opacity-40 text-left border-b border-nav-bg/5">
                <th className="pb-4">Paciente</th>
                <th className="pb-4">Concepto</th>
                <th className="pb-4">Fecha</th>
                <th className="pb-4">Monto</th>
                <th className="pb-4">Estatus</th>
                <th className="pb-4">Acción</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {transactions.map(t => (
                <tr key={t.id} className="border-b border-nav-bg/5 hover:bg-app-bg/30 transition-colors">
                  <td className="py-4 font-bold text-nav-bg">{t.patientName}</td>
                  <td className="py-4 opacity-60">{t.concept}</td>
                  <td className="py-4 opacity-60">{t.date}</td>
                  <td className="py-4 font-bold">${t.amount}</td>
                  <td className="py-4">
                    <span className={cn(
                      "px-2 py-1 rounded-full text-[8px] font-bold uppercase",
                      t.status === "Pagado" ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"
                    )}>
                      {t.status}
                    </span>
                  </td>
                  <td className="py-4">
                    <button className="text-nav-active hover:underline font-bold text-[10px] uppercase">Recibo</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderAddAppointment = () => (
    <div className="max-w-2xl mx-auto space-y-8 pb-20">
      <div className="glass-widget p-10">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-nav-active/10 rounded-2xl flex items-center justify-center text-nav-active">
            <Calendar size={24} />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-nav-bg">Nueva Cita</h3>
            <p className="text-xs font-bold opacity-40 uppercase tracking-widest">Registro de Agenda Clínica</p>
          </div>
        </div>

        <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest opacity-40 ml-4">Paciente</label>
              <select className="w-full bg-app-bg border-none rounded-2xl p-4 text-xs font-bold text-nav-bg focus:ring-2 focus:ring-nav-active/20">
                <option>Seleccionar Paciente...</option>
                {MOCK_PATIENTS.map(p => <option key={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest opacity-40 ml-4">Tipo de Consulta</label>
              <select className="w-full bg-app-bg border-none rounded-2xl p-4 text-xs font-bold text-nav-bg focus:ring-2 focus:ring-nav-active/20">
                <option>Primera Vez</option>
                <option>Seguimiento</option>
                <option>Emergencia</option>
                <option>Terapia de Grupo</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest opacity-40 ml-4">Fecha</label>
              <input type="date" className="w-full bg-app-bg border-none rounded-2xl p-4 text-xs font-bold text-nav-bg focus:ring-2 focus:ring-nav-active/20" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest opacity-40 ml-4">Hora</label>
              <input type="time" className="w-full bg-app-bg border-none rounded-2xl p-4 text-xs font-bold text-nav-bg focus:ring-2 focus:ring-nav-active/20" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest opacity-40 ml-4">Motivo de Consulta / Notas</label>
            <textarea 
              placeholder="Breve descripción del motivo..."
              className="w-full bg-app-bg border-none rounded-2xl p-4 text-xs font-bold text-nav-bg focus:ring-2 focus:ring-nav-active/20 min-h-[100px]"
            />
          </div>

          <div className="pt-4">
            <button className="w-full bg-nav-bg text-white py-4 rounded-2xl font-bold uppercase tracking-widest hover:bg-nav-active transition-all shadow-xl flex items-center justify-center gap-3">
              <Plus size={18} />
              Agendar Cita
            </button>
          </div>
        </form>
      </div>

      <div className="glass-widget p-8 bg-nav-active/5 border-nav-active/20">
        <div className="flex items-start gap-4">
          <AlertTriangle className="text-nav-active mt-1" size={20} />
          <div>
            <p className="text-[10px] font-bold text-nav-active uppercase tracking-widest mb-1">Recordatorio Automático</p>
            <p className="text-[10px] text-nav-bg/60 leading-relaxed">
              Al agendar, el sistema enviará automáticamente una confirmación vía WhatsApp y Email al paciente con las instrucciones de acceso y política de cancelación.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSecurity = () => (
    <div className="space-y-8 h-full overflow-y-auto no-scrollbar pb-20">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="glass-widget p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-green-500/10 rounded-2xl flex items-center justify-center text-green-500">
            <Shield size={24} />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase opacity-40">Estado Sistema</p>
            <p className="text-sm font-bold text-nav-bg">Encriptado (AES-256)</p>
          </div>
        </div>
        <div className="glass-widget p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-nav-active/10 rounded-2xl flex items-center justify-center text-nav-active">
            <Lock size={24} />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase opacity-40">Accesos Hoy</p>
            <p className="text-sm font-bold text-nav-bg">12 Sesiones Activas</p>
          </div>
        </div>
        <div className="glass-widget p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-500">
            <AlertTriangle size={24} />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase opacity-40">Alertas Críticas</p>
            <p className="text-sm font-bold text-nav-bg">0 Incidentes</p>
          </div>
        </div>
      </div>

      <div className="glass-widget p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-xl font-bold text-nav-bg">Bitácora de Auditoría (NOM-024)</h3>
            <p className="text-xs font-bold opacity-40 uppercase tracking-widest">Trazabilidad de Acceso a Datos Sensibles</p>
          </div>
          <button className="flex items-center gap-2 bg-nav-bg text-white px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-nav-active transition-all">
            <Download size={14} />
            Exportar Log
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-[10px] font-bold uppercase tracking-widest opacity-40 text-left border-b border-nav-bg/5">
                <th className="pb-4">Usuario</th>
                <th className="pb-4">Acción</th>
                <th className="pb-4">Recurso</th>
                <th className="pb-4">Timestamp</th>
                <th className="pb-4">IP</th>
                <th className="pb-4">Estatus</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {MOCK_AUDIT_LOGS.map(log => (
                <tr key={log.id} className="border-b border-nav-bg/5 hover:bg-app-bg/30 transition-colors">
                  <td className="py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-nav-bg/10 flex items-center justify-center text-[8px] font-bold">
                        {log.userName.charAt(0)}
                      </div>
                      <span className="font-bold text-nav-bg">{log.userName}</span>
                    </div>
                  </td>
                  <td className="py-4 opacity-70">{log.action}</td>
                  <td className="py-4">
                    <span className="bg-nav-bg/5 px-2 py-1 rounded-lg text-[10px] font-medium">{log.resource}</span>
                  </td>
                  <td className="py-4 opacity-50 font-mono text-[10px]">{log.timestamp}</td>
                  <td className="py-4 opacity-50 font-mono text-[10px]">{log.ip}</td>
                  <td className="py-4">
                    <span className={cn(
                      "px-2 py-1 rounded-full text-[8px] font-bold uppercase",
                      log.status === "Éxito" ? "bg-green-500/10 text-green-500" : 
                      log.status === "Fallo" ? "bg-red-500/10 text-red-500" : "bg-yellow-500/10 text-yellow-500"
                    )}>
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="glass-widget p-8">
          <h4 className="text-sm font-bold uppercase tracking-widest opacity-40 mb-6">Integridad de Archivos</h4>
          <div className="space-y-4">
            <FileIntegrityItem label="Base de Datos" status="Verificada" date="Hace 2 min" />
            <FileIntegrityItem label="Expedientes PDF" status="Verificada" date="Hace 5 min" />
            <FileIntegrityItem label="Logs de Sistema" status="Verificada" date="Hace 1 min" />
          </div>
        </div>
        <div className="glass-widget p-8 bg-nav-bg text-white">
          <h4 className="text-sm font-bold uppercase tracking-widest opacity-60 mb-4">Certificación COFEPRIS</h4>
          <p className="text-xs leading-relaxed opacity-80">
            Este sistema cumple con los lineamientos técnicos de la norma **NOM-024-SSA3-2012** para el intercambio de información en salud.
          </p>
          <div className="mt-6 flex items-center gap-4">
             <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
                <Shield className="text-white" />
             </div>
             <div>
                <p className="text-[10px] font-bold uppercase tracking-widest">ID de Auditoría</p>
                <p className="text-xs font-mono">CFP-2026-X9921</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="h-screen w-full flex flex-col p-4 md:p-8 max-w-[1400px] mx-auto relative overflow-hidden">
      <header className="flex items-center justify-between mb-8 gap-4">
        <div className="flex-1 max-w-xl relative">
          <input 
            type="text" 
            placeholder="SEARCH" 
            className="w-full bg-white rounded-full py-3 px-6 pr-12 text-xs font-bold tracking-widest text-nav-bg/50 border-none shadow-sm focus:ring-2 focus:ring-nav-active/20"
          />
          <Search className="absolute right-5 top-1/2 -translate-y-1/2 text-nav-bg" size={18} />
        </div>
        
        <div className="flex items-center gap-4 md:gap-8">
          <button className="text-nav-bg/60 hover:text-nav-bg transition-colors"><Bell size={22} /></button>
          <button className="text-nav-bg/60 hover:text-nav-bg transition-colors"><Settings size={22} /></button>
          <button onClick={toggleRole} className="text-nav-bg/60 hover:text-nav-bg transition-colors flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase hidden md:inline">{user.role}</span>
            <Menu size={22} />
          </button>
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm overflow-hidden border-2 border-white">
             <img 
               src={user.role === "Especialista" 
                 ? "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQIyDuG7c069twPjWS8H-IJ-4ICALLaVW2sBrZs2dUSyg&s&ec=121585071" 
                 : "https://s3.us-east-1.amazonaws.com/doctoralia.com.mx/doctor/abac82/abac8242168070fef49058cc2381374b_large.jpg"
               } 
               alt="avatar" 
               referrerPolicy="no-referrer"
               className="w-full h-full object-cover"
             />
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pb-32 space-y-8 no-scrollbar">
        {activeTab === "home" && renderHome()}
        {activeTab === "users" && renderPatientDetails()}
        {activeTab === "monitor" && user.role === "Especialista" && renderFinance()}
        {activeTab === "grid" && renderConfiguration()}
        {activeTab === "shield" && user.role === "Especialista" && renderSecurity()}
        {activeTab === "citas" && renderAddAppointment()}
      </main>

      <nav className="bottom-nav-container">
        <NavButton icon={<Home />} active={activeTab === "home"} onClick={() => setActiveTab("home")} />
        <NavButton icon={<Users />} active={activeTab === "users"} onClick={() => setActiveTab("users")} />
        <NavButton icon={<Plus />} active={activeTab === "citas"} onClick={() => setActiveTab("citas")} />
        {user.role === "Especialista" && (
          <>
            <NavButton icon={<CreditCard />} active={activeTab === "monitor"} onClick={() => setActiveTab("monitor")} />
            <NavButton icon={<Shield />} active={activeTab === "shield"} onClick={() => setActiveTab("shield")} />
          </>
        )}
        <NavButton icon={<LayoutGrid />} active={activeTab === "grid"} onClick={() => setActiveTab("grid")} />
        <NavButton icon={<LogOut />} active={false} onClick={() => {}} className="text-white/40 hover:text-white" />
      </nav>

      <AnimatePresence>
        {showInstallPopup && (
          <motion.div 
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed bottom-32 left-4 right-4 md:left-auto md:right-8 md:w-96 z-[100]"
          >
            <div className="glass-widget p-6 bg-nav-bg text-white shadow-2xl border-white/10">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                    <Sparkles className="text-nav-active" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold uppercase tracking-widest">Instalar App</h4>
                    <p className="text-[10px] opacity-60 uppercase">Psicología Dashboard</p>
                  </div>
                </div>
                <button onClick={() => setShowInstallPopup(false)} className="text-white/40 hover:text-white">
                  <Plus className="rotate-45" size={20} />
                </button>
              </div>
              <p className="text-xs leading-relaxed opacity-80 mb-6">
                Instala nuestra aplicación en tu dispositivo para un acceso más rápido y una experiencia nativa premium.
              </p>
              <button 
                onClick={handleInstallClick}
                className="w-full bg-nav-active text-white py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-white hover:text-nav-bg transition-all shadow-lg"
              >
                Instalar Ahora
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FileIntegrityItem({ label, status, date }: { label: string, status: string, date: string }) {
  return (
    <div className="flex items-center justify-between p-4 bg-app-bg rounded-2xl">
      <div className="flex items-center gap-3">
        <div className="w-2 h-2 bg-green-500 rounded-full" />
        <span className="text-xs font-bold">{label}</span>
      </div>
      <div className="text-right">
        <p className="text-[10px] font-bold text-green-500 uppercase">{status}</p>
        <p className="text-[8px] opacity-40 uppercase">{date}</p>
      </div>
    </div>
  );
}

function SettingToggle({ label, active }: { label: string, active: boolean }) {
  return (
    <div className="flex items-center justify-between p-4 bg-app-bg rounded-2xl">
      <span className="text-xs font-bold">{label}</span>
      <div className={cn(
        "w-10 h-5 rounded-full relative transition-colors",
        active ? "bg-nav-active" : "bg-nav-bg/10"
      )}>
        <div className={cn(
          "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
          active ? "right-1" : "left-1"
        )} />
      </div>
    </div>
  );
}

function NavButton({ icon, active, onClick, className }: { icon: React.ReactNode, active: boolean, onClick: () => void, className?: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "relative p-4 transition-all duration-300 rounded-2xl",
        active ? "bg-nav-active text-white shadow-lg -translate-y-2" : "text-white/60 hover:text-white",
        className
      )}
    >
      {React.isValidElement(icon) && React.cloneElement(icon as React.ReactElement<any>, { size: 24 })}
      {active && (
        <motion.div 
          layoutId="nav-active"
          className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full"
        />
      )}
    </button>
  );
}

function ShortcutItem({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <div className="flex flex-col items-center gap-3 group cursor-pointer">
      <div className="w-16 h-16 rounded-full border-2 border-nav-bg/10 flex items-center justify-center text-nav-bg group-hover:bg-nav-bg group-hover:text-white transition-all duration-300">
        {React.isValidElement(icon) && React.cloneElement(icon as React.ReactElement<any>, { size: 24 })}
      </div>
      <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">{label}</span>
    </div>
  );
}

function InfoItem({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="text-nav-active">{icon}</div>
      <div>
        <p className="text-[8px] font-bold uppercase opacity-40">{label}</p>
        <p className="text-[10px] font-bold text-nav-bg">{value}</p>
      </div>
    </div>
  );
}

function FinanceStat({ label, value, trend }: { label: string, value: string, trend: string }) {
  return (
    <div className="glass-widget p-6">
      <p className="text-[10px] font-bold uppercase tracking-widest opacity-40 mb-1">{label}</p>
      <div className="flex items-baseline gap-3">
        <h4 className="text-2xl font-bold text-nav-bg">{value}</h4>
        <span className={cn(
          "text-[10px] font-bold",
          trend.startsWith('+') ? "text-green-500" : "text-red-500"
        )}>{trend}</span>
      </div>
    </div>
  );
}

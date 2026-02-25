import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sun, User, MapPin, Zap, Home, Cpu, Wifi, Camera, Send, 
  CheckCircle2, ChevronRight, ChevronLeft, Loader2, AlertCircle, Trash2, Plus
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type Step = 'general' | 'energy' | 'installation' | 'electrical' | 'logistics' | 'photos' | 'review';

export default function SurveyForm() {
  const [currentStep, setCurrentStep] = useState<Step>('general');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [evidences, setEvidences] = useState<string[]>([]);
  
  const { register, handleSubmit, watch, formState: { errors } } = useForm();

  const steps: { id: Step; label: string; icon: React.ReactNode }[] = [
    { id: 'general', label: 'General', icon: <User size={18} /> },
    { id: 'energy', label: 'Energía', icon: <Zap size={18} /> },
    { id: 'installation', label: 'Instalación', icon: <Home size={18} /> },
    { id: 'electrical', label: 'Eléctrica', icon: <Cpu size={18} /> },
    { id: 'logistics', label: 'Logística', icon: <Wifi size={18} /> },
    { id: 'photos', label: 'Evidencias', icon: <Camera size={18} /> },
    { id: 'review', label: 'Revisión', icon: <CheckCircle2 size={18} /> },
  ];

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const fileArray = Array.from(files);
      fileArray.forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setEvidences(prev => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeEvidence = (index: number) => {
    setEvidences(prev => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: any) => {
    setIsSubmitting(true);
    try {
      const payload = {
        ...data,
        evidences: evidences,
      };

      const response = await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setIsSuccess(true);
      } else {
        alert(result.message || "Hubo un error al enviar el reporte.");
      }
    } catch (error) {
      console.error(error);
      alert("Error de conexión. Verifique que el servidor esté corriendo.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => {
    const currentIndex = steps.findIndex(s => s.id === currentStep);
    if (currentIndex < steps.length - 1) {
      setCurrentStep(steps[currentIndex + 1].id);
    }
  };

  const prevStep = () => {
    const currentIndex = steps.findIndex(s => s.id === currentStep);
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1].id);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-voltara-bg">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="glass p-12 rounded-3xl text-center max-w-md"
        >
          <div className="w-20 h-20 bg-voltara-accent/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="text-voltara-accent" size={40} />
          </div>
          <h1 className="text-3xl font-bold mb-4">¡Reporte Enviado!</h1>
          <p className="text-gray-400 mb-8">
            La información técnica y las evidencias fotográficas han sido enviadas a ramirezp.edwin@gmail.com correctamente.
          </p>
          <button 
            onClick={() => window.location.reload()}
            className="w-full py-4 bg-voltara-accent hover:bg-voltara-accent-light text-white font-bold rounded-xl transition-all"
          >
            Nueva Visita
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-voltara-bg text-white pb-24">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-voltara-border px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-voltara-accent rounded-lg flex items-center justify-center">
            <Sun className="text-white" size={24} />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">VOLTARA</h1>
            <p className="text-[10px] text-voltara-accent font-bold uppercase tracking-widest">Visita Técnica</p>
          </div>
        </div>
        <div className="text-right hidden sm:block">
          <p className="text-xs text-gray-400">Edwin Ramirez</p>
          <p className="text-[10px] text-gray-500 uppercase">Surveyor</p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6 mt-8">
        {/* Progress Bar */}
        <div className="mb-12 overflow-x-auto pb-4">
          <div className="flex justify-between min-w-[600px]">
            {steps.map((step, idx) => (
              <div 
                key={step.id} 
                className="flex flex-col items-center gap-2 relative z-10"
                onClick={() => setCurrentStep(step.id)}
              >
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer",
                  currentStep === step.id ? "bg-voltara-accent text-white scale-110 shadow-[0_0_15px_rgba(255,107,0,0.4)]" : 
                  steps.findIndex(s => s.id === currentStep) > idx ? "bg-voltara-accent/20 text-voltara-accent" : "bg-voltara-card text-gray-600 border border-voltara-border"
                )}>
                  {step.icon}
                </div>
                <span className={cn(
                  "text-[10px] font-bold uppercase tracking-wider",
                  currentStep === step.id ? "text-voltara-accent" : "text-gray-600"
                )}>
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit(onSubmit)}>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="glass p-8 rounded-3xl border border-voltara-border"
            >
              {currentStep === 'general' && (
                <div className="space-y-6">
                  <h2 className="section-title"><User size={20} /> Información General</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="label-text">Nombre del Cliente / Razón Social</label>
                      <input {...register('generalInfo.clientName')} className="input-field" placeholder="Ej. Juan Pérez" />
                    </div>
                    <div>
                      <label className="label-text">Persona de Contacto y Teléfono</label>
                      <input {...register('generalInfo.contact')} className="input-field" placeholder="+57 300..." />
                    </div>
                    <div className="md:col-span-2">
                      <label className="label-text">Dirección Exacta (Coordenadas GPS)</label>
                      <input {...register('generalInfo.address')} className="input-field" placeholder="Calle 123 #45-67" />
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 'energy' && (
                <div className="space-y-6">
                  <h2 className="section-title"><Zap size={20} /> Perfil Energético</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="label-text">Consumo Promedio Mensual (kWh)</label>
                      <input type="number" {...register('energyProfile.monthlyConsumption')} className="input-field" placeholder="0.00" />
                    </div>
                    <div>
                      <label className="label-text">Tipo de Tarifa</label>
                      <select {...register('energyProfile.tariffType')} className="input-field">
                        <option value="residencial">Residencial</option>
                        <option value="comercial">Comercial</option>
                        <option value="industrial">Industrial</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 'installation' && (
                <div className="space-y-6">
                  <h2 className="section-title"><Home size={20} /> Área de Instalación</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="label-text">Dimensiones Disponibles (m²)</label>
                      <input type="number" {...register('installationArea.dimensions')} className="input-field" placeholder="Ej. 50" />
                    </div>
                    <div>
                      <label className="label-text">Orientación (Azimut °)</label>
                      <input type="number" {...register('installationArea.orientation')} className="input-field" placeholder="180" />
                    </div>
                    <div>
                      <label className="label-text">Inclinación (°)</label>
                      <input type="number" {...register('installationArea.inclination')} className="input-field" placeholder="15" />
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 'electrical' && (
                <div className="space-y-6">
                  <h2 className="section-title"><Cpu size={20} /> Infraestructura Eléctrica</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="label-text">Sistema de Red</label>
                      <select {...register('electricalInfra.gridSystem')} className="input-field">
                        <option value="monofasico">Monofásico</option>
                        <option value="bifasico">Bifásico</option>
                        <option value="trifasico">Trifásico</option>
                      </select>
                    </div>
                    <div>
                      <label className="label-text">Voltaje Medido (V)</label>
                      <input type="number" {...register('electricalInfra.voltage')} className="input-field" placeholder="220" />
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 'logistics' && (
                <div className="space-y-6">
                  <h2 className="section-title"><Wifi size={20} /> Conectividad</h2>
                  <div className="flex items-center gap-3">
                    <input type="checkbox" {...register('logistics.wifi')} className="w-5 h-5 accent-voltara-accent" />
                    <label className="label-text mb-0">¿Señal de Internet cerca del inversor?</label>
                  </div>
                </div>
              )}

              {currentStep === 'photos' && (
                <div className="space-y-6">
                  <h2 className="section-title"><Camera size={20} /> Evidencias Fotográficas</h2>
                  <p className="text-sm text-gray-400 italic">Capture o suba múltiples fotos de la visita.</p>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {evidences.map((img, idx) => (
                      <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-voltara-border group">
                        <img src={img} className="w-full h-full object-cover" alt={`Evidencia ${idx}`} />
                        <button 
                          type="button"
                          onClick={() => removeEvidence(idx)}
                          className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                    
                    <label className="aspect-square glass border-2 border-dashed border-voltara-border rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-voltara-accent transition-all group">
                      <Plus className="text-gray-500 group-hover:text-voltara-accent" size={32} />
                      <span className="text-[10px] font-bold uppercase text-gray-500 group-hover:text-voltara-accent mt-2">Agregar</span>
                      <input type="file" multiple accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                    </label>
                  </div>
                </div>
              )}

              {currentStep === 'review' && (
                <div className="space-y-6">
                  <h2 className="section-title"><CheckCircle2 size={20} /> Revisión Final</h2>
                  <div className="bg-voltara-card/50 p-6 rounded-2xl border border-voltara-border space-y-4">
                    <div className="flex justify-between items-center border-b border-voltara-border pb-2">
                      <span className="text-gray-400">Cliente</span>
                      <span className="font-bold">{watch('generalInfo.clientName') || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-voltara-border pb-2">
                      <span className="text-gray-400">Evidencias</span>
                      <span className="font-bold">{evidences.length} fotos</span>
                    </div>
                    <div>
                      <label className="label-text">Notas Adicionales</label>
                      <textarea {...register('additionalNotes')} className="input-field h-24" placeholder="Observaciones finales..." />
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3 p-4 bg-voltara-accent/10 rounded-xl border border-voltara-accent/20">
                    <AlertCircle className="text-voltara-accent shrink-0" size={20} />
                    <p className="text-xs text-gray-300">
                      Al enviar, se enviará un reporte profesional a ramirezp.edwin@gmail.com.
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="mt-8 flex items-center justify-between">
            <button 
              type="button"
              onClick={prevStep}
              disabled={currentStep === 'general'}
              className="flex items-center gap-2 px-6 py-3 rounded-xl border border-voltara-border text-gray-400 hover:text-white hover:border-white transition-all disabled:opacity-0"
            >
              <ChevronLeft size={20} /> Anterior
            </button>

            {currentStep === 'review' ? (
              <button 
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 px-8 py-3 bg-voltara-accent hover:bg-voltara-accent-light text-white font-bold rounded-xl shadow-[0_0_20px_rgba(255,107,0,0.3)] transition-all disabled:opacity-50"
              >
                {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
                Enviar Reporte
              </button>
            ) : (
              <button 
                type="button"
                onClick={nextStep}
                className="flex items-center gap-2 px-8 py-3 bg-voltara-accent hover:bg-voltara-accent-light text-white font-bold rounded-xl shadow-[0_0_20px_rgba(255,107,0,0.3)] transition-all"
              >
                Siguiente <ChevronRight size={20} />
              </button>
            )}
          </div>
        </form>
      </main>

      {/* Footer Info */}
      <footer className="fixed bottom-0 left-0 right-0 glass border-t border-voltara-border px-6 py-3 flex justify-between items-center text-[10px] text-gray-500 uppercase tracking-widest">
        <span>Voltara Energy Solutions © 2026</span>
        <span className="flex items-center gap-1"><MapPin size={10} /> Site Survey Tool v1.1</span>
      </footer>
    </div>
  );
}

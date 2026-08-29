import React from 'react';
import { 
  Target, 
  Megaphone, 
  BarChart2, 
  TrendingUp, 
  ArrowUpRight 
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export const MarketingDashboard: React.FC = () => {
  const channelData = [
    { name: 'Redes Sociales (Meta)', leads: 420, conversion: 28 },
    { name: 'Google Search Ads', leads: 310, conversion: 35 },
    { name: 'Ferias Educativas', leads: 180, conversion: 42 },
    { name: 'Recomendaciones', leads: 150, conversion: 55 },
    { name: 'Visitas Directas', leads: 90, conversion: 22 },
  ];

  return (
    <div className="space-y-6 select-none">
      
      {/* Header Banner */}
      <div className="bg-[#0E1B3A] text-white p-6 rounded-2xl border border-[#2D4F7D] shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 text-[10px] font-bold bg-[#F0DD00] text-[#0E1B3A] rounded-full inline-block mb-1.5">
            Módulo de Marketing & Estrategia Comercial ESAM
          </span>
          <h2 className="text-xl font-black text-white">Captación de Prospectos, Campañas & Conversión</h2>
          <p className="text-xs text-[#D9E1EC] mt-0.5">
            Seguimiento de ROI de campañas de admisión, tasa de respuesta por canal y optimización del embudo inicial.
          </p>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white border border-[#D9E1EC] rounded-2xl shadow-sm space-y-1">
          <div className="flex items-center justify-between text-[#5D6B82] text-xs font-bold">
            <span>Total Prospectos</span>
            <Target className="w-4 h-4 text-[#1D395D]" />
          </div>
          <p className="text-2xl font-black text-[#0E1B3A]">1,150</p>
          <span className="text-[11px] font-bold text-[#16A34A] flex items-center gap-1">
            <ArrowUpRight className="w-3 h-3" /> +14.2% respecto a periodo previo
          </span>
        </div>

        <div className="p-4 bg-white border border-[#D9E1EC] rounded-2xl shadow-sm space-y-1">
          <div className="flex items-center justify-between text-[#5D6B82] text-xs font-bold">
            <span>Campañas Activas</span>
            <Megaphone className="w-4 h-4 text-[#1D395D]" />
          </div>
          <p className="text-2xl font-black text-[#0E1B3A]">8</p>
          <span className="text-[11px] font-bold text-[#5D6B82]">Meta, Google Ads & BTL</span>
        </div>

        <div className="p-4 bg-white border border-[#D9E1EC] rounded-2xl shadow-sm space-y-1">
          <div className="flex items-center justify-between text-[#5D6B82] text-xs font-bold">
            <span>Tasa Conversión Global</span>
            <TrendingUp className="w-4 h-4 text-[#16A34A]" />
          </div>
          <p className="text-2xl font-black text-[#0E1B3A]">34.8%</p>
          <span className="text-[11px] font-bold text-[#16A34A] flex items-center gap-1">
            <ArrowUpRight className="w-3 h-3" /> +2.1% meta alcanzada
          </span>
        </div>

        <div className="p-4 bg-white border border-[#D9E1EC] rounded-2xl shadow-sm space-y-1">
          <div className="flex items-center justify-between text-[#5D6B82] text-xs font-bold">
            <span>Costo por Lead Promedio</span>
            <BarChart2 className="w-4 h-4 text-[#2563EB]" />
          </div>
          <p className="text-2xl font-black text-[#0E1B3A]">Bs 18.50</p>
          <span className="text-[11px] font-bold text-[#16A34A]">-Bs 2.10 reducción eficiencia</span>
        </div>
      </div>

      {/* Chart Section */}
      <div className="p-6 bg-white border border-[#D9E1EC] rounded-2xl shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-[#0E1B3A] flex items-center gap-2">
          <BarChart2 className="w-4 h-4 text-[#1D395D]" />
          Rendimiento por Canal de Captación (Gestión 2026-I)
        </h3>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={channelData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF2F7" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#5D6B82' }} />
              <YAxis tick={{ fontSize: 11, fill: '#5D6B82' }} />
              <Tooltip />
              <Bar dataKey="leads" fill="#1D395D" radius={[6, 6, 0, 0]} name="Leads Generados" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};

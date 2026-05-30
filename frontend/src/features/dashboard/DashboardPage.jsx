import { useEffect, useState } from 'react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CalendarClock, CircleDollarSign, Stethoscope, Users2 } from 'lucide-react';
import { api } from '../../services/api';
import { MetricCard } from '../../components/MetricCard';

export const DashboardPage = () => {
  const [data, setData] = useState({ kpis: {}, appointments: [] });

  useEffect(() => {
    api.get('/dashboard/overview').then((response) => setData(response.data));
  }, []);

  const chartData = [
    { name: 'Agendadas', value: data.kpis.appointmentsToday || 0 },
    { name: 'Confirmadas', value: data.kpis.confirmed || 0 },
    { name: 'Realizadas', value: data.kpis.completed || 0 },
    { name: 'Pendencias', value: data.kpis.pendingPayments || 0 },
  ];

  return (
    <section className="space-y-6">
      <header className="app-panel rounded-[1.75rem] p-6 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <span className="app-badge">Painel clínico</span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Visão geral da operação odontológica</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">KPIs, agenda e faturamento em um layout mais limpo, moderno e profissional.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl bg-white/60 px-4 py-3 shadow-sm dark:bg-white/5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Agenda</p>
              <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">Hoje</p>
            </div>
            <div className="rounded-2xl bg-white/60 px-4 py-3 shadow-sm dark:bg-white/5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Equipe</p>
              <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">Ativa</p>
            </div>
          </div>
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-4">
        <MetricCard title="Consultas hoje" value={data.kpis.appointmentsToday || 0} hint="Agenda do dia" icon={CalendarClock} />
        <MetricCard title="Confirmadas" value={data.kpis.confirmed || 0} hint="Recepção" icon={Users2} />
        <MetricCard title="Realizadas" value={data.kpis.completed || 0} hint="Atendimento" icon={Stethoscope} />
        <MetricCard title="Receita paga" value={`R$ ${data.kpis.revenue || 0}`} hint="Financeiro" icon={CircleDollarSign} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <article className="app-panel-strong rounded-[1.75rem] p-5 sm:p-6">
          <h3 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">Indicadores</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#0f766e" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="app-panel-strong rounded-[1.75rem] p-5 sm:p-6">
          <h3 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">Consultas do dia</h3>
          <ul className="space-y-2 text-sm">
            {data.appointments.map((appointment) => (
              <li key={appointment.id} className="rounded-2xl border border-[rgba(15,118,110,0.12)] bg-white/70 p-3 dark:border-white/10 dark:bg-white/5">
                {new Date(appointment.startAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                {' - '}
                {appointment.patient.fullName}
                {' ('}
                {appointment.status}
                {')'}
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
};

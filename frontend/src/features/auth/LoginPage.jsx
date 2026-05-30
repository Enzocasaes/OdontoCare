import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { login } from './authSlice';
import { maskEmail } from '../../utils/masks';
import { CalendarDays, HeartPulse, ShieldCheck, Sparkles, Stethoscope } from 'lucide-react';

const schema = z.object({
  email: z.string().email('Informe um email valido'),
  password: z.string().min(6, 'Minimo de 6 caracteres'),
});

export const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, token } = useSelector((state) => state.auth);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  // Se já estiver autenticado, redireciona para home
  if (token) {
    return <Navigate to="/" replace />;
  }

  const onSubmit = async (data) => {
    const result = await dispatch(login(data));
    if (!result.error) navigate('/');
  };

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-6xl overflow-hidden rounded-[2rem] border border-white/30 bg-white/60 shadow-[0_30px_90px_rgba(10,60,50,0.16)] backdrop-blur-xl lg:grid-cols-[1.05fr_0.95fr]">
        <aside className="relative overflow-hidden bg-[linear-gradient(145deg,_#0b2a28,_#0f766e_48%,_#14b8a6)] p-8 text-white sm:p-10 lg:p-12">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(125,211,252,0.35),_transparent_28%),radial-gradient(circle_at_bottom_left,_rgba(255,255,255,0.16),_transparent_24%)]" />
          <div className="relative flex h-full flex-col justify-between gap-8">
            <div>
              <div className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-50/90">
                <HeartPulse size={16} />
                OdontoCare Premium
              </div>
              <h1 className="mt-6 max-w-md text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                Gestão odontológica com aparência de clínica de alto padrão.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-7 text-cyan-50/85 sm:text-lg">
                Uma interface mais limpa, confiável e focada em atendimento, agenda e operação clínica.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { icon: ShieldCheck, title: 'Segurança', text: 'Acesso protegido e controle por perfil.' },
                { icon: Stethoscope, title: 'Clínica', text: 'Fluxos práticos para equipe e pacientes.' },
                { icon: CalendarDays, title: 'Agenda', text: 'Visão clara do dia e das prioridades.' },
              ].map((item) => (
                <div key={item.title} className="rounded-2xl border border-white/12 bg-white/10 p-4 backdrop-blur-sm">
                  <item.icon size={18} className="text-cyan-100" />
                  <h2 className="mt-3 text-sm font-bold text-white">{item.title}</h2>
                  <p className="mt-1 text-xs leading-5 text-cyan-50/80">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <section className="flex items-center justify-center p-6 sm:p-10 lg:p-12">
          <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-md rounded-[1.75rem] border border-[rgba(15,118,110,0.12)] bg-white/88 p-8 shadow-[0_24px_60px_rgba(10,60,50,0.08)] backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100">
                <Sparkles size={20} />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">Entrar no sistema</h2>
                <p className="mt-1 text-sm text-slate-500">Acesso seguro para a equipe clínica</p>
              </div>
            </div>

            <div className="mt-8 space-y-5">
              <div>
                <label className="text-sm font-semibold text-slate-700">Email</label>
                <input
                  {...register('email', { setValueAs: (value) => maskEmail(value) })}
                  type="email"
                  autoComplete="email"
                  placeholder="voce@odontocare.com"
                  className="app-input mt-2"
                />
                {errors.email && <p className="mt-1 text-xs font-medium text-rose-600">{errors.email.message}</p>}
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700">Senha</label>
                <input
                  type="password"
                  {...register('password')}
                  placeholder="Digite sua senha"
                  className="app-input mt-2"
                />
                {errors.password && <p className="mt-1 text-xs font-medium text-rose-600">{errors.password.message}</p>}
              </div>

              {error && <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>}

              <button disabled={loading} className="app-button-primary w-full">
                {loading ? 'Entrando...' : 'Acessar plataforma'}
              </button>

              <Link to="/forgot-password" className="block text-center text-sm font-semibold text-emerald-700 transition hover:text-emerald-800">
                Esqueci minha senha
              </Link>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
};

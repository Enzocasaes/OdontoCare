import { HeartPulse, LogOut, Menu, Moon, ShieldCheck, Sparkles, Sun } from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../features/auth/authSlice';

const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/clinics', label: 'Consultórios', adminOnly: true },
  { to: '/patients', label: 'Pacientes' },
  { to: '/appointments', label: 'Agenda' },
  { to: '/finance', label: 'Financeiro' },
  { to: '/reports', label: 'Relatórios' },
  { to: '/users', label: 'Usuarios', adminOnly: true },
  { to: '/dentists', label: 'Dentistas', adminOnly: true },
  // logs removed from main navigation per admin requirements
];

export const AppLayout = () => {
  const [darkMode, setDarkMode] = useState(localStorage.getItem('theme') === 'dark');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const currentRole = user?.role === 'ADMIN' ? 'Gestão clínica' : 'Atendimento assistido';

  return (
    <div className="app-shell min-h-screen text-slate-900 dark:text-slate-100">
      <div className="mx-auto grid min-h-screen w-full max-w-[1600px] gap-4 p-3 sm:p-4 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-6">
        <aside className="app-panel relative overflow-hidden rounded-[1.75rem] bg-[#0b2a28] p-5 text-white shadow-2xl lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)]">
          <div className="absolute inset-x-0 top-0 h-28 bg-[radial-gradient(circle_at_top_right,_rgba(125,211,252,0.28),_transparent_60%)]" />
          <div className="relative flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/12 text-cyan-200 ring-1 ring-white/12">
                <HeartPulse size={22} />
              </div>
              <div>
                <h1 className="text-lg font-extrabold tracking-tight">OdontoCare</h1>
                <p className="text-xs text-cyan-100/75">Clínica digital premium</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/90 lg:hidden"
              aria-label="Alternar menu"
            >
              <Menu size={18} />
            </button>
          </div>

          <div className="relative mt-5 rounded-2xl border border-white/10 bg-white/8 p-4 backdrop-blur">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-400/15 text-emerald-200 ring-1 ring-emerald-400/20">
                <ShieldCheck size={20} />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{user?.name ?? 'Usuário autenticado'}</p>
                <p className="truncate text-xs text-cyan-100/70">{user?.email ?? 'Acesso seguro'}</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-50/80">
              <span className="rounded-full bg-white/8 px-3 py-1">{user?.role ?? 'MEMBRO'}</span>
              <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-emerald-100">{currentRole}</span>
            </div>
          </div>

          <nav className={`relative mt-6 flex flex-col gap-1.5 ${sidebarOpen ? 'block' : 'hidden lg:flex'}`}>
            {user && links
              .filter((l) => (user.role === 'ADMIN' ? l.adminOnly : !l.adminOnly))
              .map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `group flex items-center justify-between rounded-2xl px-3 py-3 text-sm font-medium transition ${
                      isActive
                        ? 'bg-white text-[#08302c] shadow-lg shadow-cyan-900/20'
                        : 'text-cyan-50/80 hover:bg-white/8 hover:text-white'
                    }`
                  }
                >
                  <span>{link.label}</span>
                  <Sparkles size={15} className="opacity-40 transition group-hover:opacity-80" />
                </NavLink>
              ))}
          </nav>

          <div className="relative mt-auto hidden rounded-2xl border border-white/10 bg-white/6 p-4 text-sm text-cyan-50/80 lg:block">
            <p className="font-semibold text-white">Operação clínica integrada</p>
            <p className="mt-1 text-xs leading-5 text-cyan-50/70">Agenda, pacientes, financeiro e relatórios em uma experiência única e segura.</p>
          </div>

          <div className="relative mt-5 flex gap-2">
            <button type="button" onClick={() => setDarkMode((prev) => !prev)} className="inline-flex h-11 flex-1 items-center justify-center rounded-2xl bg-white/10 text-white transition hover:bg-white/15">
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-11 flex-[1.3] items-center justify-center gap-2 rounded-2xl bg-rose-500 text-sm font-semibold text-white transition hover:bg-rose-600"
            >
              <LogOut size={16} />
              Sair
            </button>
          </div>
        </aside>

        <main className="min-w-0 rounded-[1.75rem] border border-[rgba(255,255,255,0.35)] bg-white/72 p-4 shadow-[0_24px_70px_rgba(10,60,50,0.08)] backdrop-blur-xl dark:bg-slate-900/65 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

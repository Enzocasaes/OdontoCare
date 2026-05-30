import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DollarSign, TrendingUp, TrendingDown, AlertCircle, Calendar, User, Plus, Filter } from 'lucide-react';
import { api } from '../../services/api';

export const FinancePage = () => {
  const navigate = useNavigate();
  const [treatments, setTreatments] = useState([]);
  const [overduePayments, setOverduePayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, pending, in_progress, completed
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalPaid: 0,
    totalPending: 0,
    totalOverdue: 0,
    totalTreatments: 0,
    activeTreatments: 0,
  });

  useEffect(() => {
    loadFinancialData();
  }, [filter]);

  const loadFinancialData = async () => {
    try {
      setLoading(true);
      
      // Carregar tratamentos
      const queryParams = filter !== 'all' ? `?status=${filter.toUpperCase()}` : '';
      const treatmentsRes = await api.get(`/finance/treatments${queryParams}`);
      setTreatments(treatmentsRes.data);

      // Carregar pagamentos vencidos
      const overdueRes = await api.get('/finance/payments/overdue/list');
      setOverduePayments(overdueRes.data);

      // Calcular estatísticas
      calculateStats(treatmentsRes.data);
    } catch (error) {
      console.error('Erro ao carregar dados financeiros:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (treatmentsList) => {
    let totalRevenue = 0;
    let totalPaid = 0;
    let totalPending = 0;
    let totalOverdue = 0;
    let activeTreatments = 0;

    treatmentsList.forEach((treatment) => {
      const revenue = parseFloat(treatment.totalAmount);
      totalRevenue += revenue;

      if (treatment.status === 'IN_PROGRESS' || treatment.status === 'PENDING') {
        activeTreatments++;
      }

      treatment.payments.forEach((payment) => {
        const amount = parseFloat(payment.amount);
        if (payment.status === 'PAID') {
          totalPaid += amount;
        } else {
          totalPending += amount;
          
          if (new Date(payment.dueDate) < new Date()) {
            totalOverdue += amount;
          }
        }
      });
    });

    setStats({
      totalRevenue,
      totalPaid,
      totalPending,
      totalOverdue,
      totalTreatments: treatmentsList.length,
      activeTreatments,
    });
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('pt-BR');
  };

  const getStatusBadge = (status) => {
    const badges = {
      PENDING: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-800' },
      IN_PROGRESS: { label: 'Em Andamento', color: 'bg-blue-100 text-blue-800' },
      COMPLETED: { label: 'Concluído', color: 'bg-green-100 text-green-800' },
      CANCELED: { label: 'Cancelado', color: 'bg-red-100 text-red-800' },
    };
    const badge = badges[status] || badges.PENDING;
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${badge.color}`}>
        {badge.label}
      </span>
    );
  };

  const navigateToPatientFinancial = (patientId) => {
    navigate(`/patients/${patientId}/records`);
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-teal-600"></div>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      {/* Header */}
      <header className="space-y-1">
        <span className="app-badge">Financeiro clínico</span>
        <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Gerenciamento Financeiro</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Acompanhamento completo de tratamentos, pagamentos e pendências
        </p>
      </header>

      {/* Cards de Métricas */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="app-panel-strong rounded-[1.5rem] border-l-4 border-teal-500 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Receita Total</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{formatCurrency(stats.totalRevenue)}</p>
              <p className="mt-1 text-xs text-slate-500">{stats.totalTreatments} tratamentos</p>
            </div>
            <DollarSign className="h-10 w-10 text-teal-500 opacity-60" />
          </div>
        </div>

        <div className="app-panel-strong rounded-[1.5rem] border-l-4 border-emerald-500 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Recebido</p>
              <p className="text-2xl font-bold text-emerald-600">{formatCurrency(stats.totalPaid)}</p>
              <p className="mt-1 text-xs text-slate-500">
                {stats.totalRevenue > 0 
                  ? `${((stats.totalPaid / stats.totalRevenue) * 100).toFixed(1)}% do total`
                  : '0% do total'}
              </p>
            </div>
            <TrendingUp className="h-10 w-10 text-emerald-500 opacity-60" />
          </div>
        </div>

        <div className="app-panel-strong rounded-[1.5rem] border-l-4 border-amber-500 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">A Receber</p>
              <p className="text-2xl font-bold text-amber-600">{formatCurrency(stats.totalPending)}</p>
              <p className="mt-1 text-xs text-slate-500">{stats.activeTreatments} tratamentos ativos</p>
            </div>
            <Calendar className="h-10 w-10 text-amber-500 opacity-60" />
          </div>
        </div>

        <div className="app-panel-strong rounded-[1.5rem] border-l-4 border-rose-500 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Em Atraso</p>
              <p className="text-2xl font-bold text-rose-600">{formatCurrency(stats.totalOverdue)}</p>
              <p className="mt-1 text-xs text-slate-500">{overduePayments.length} parcelas vencidas</p>
            </div>
            <AlertCircle className="h-10 w-10 text-rose-500 opacity-60" />
          </div>
        </div>
      </div>

      {/* Pagamentos Vencidos */}
      {overduePayments.length > 0 && (
        <div className="rounded-[1.5rem] border border-rose-200 bg-rose-50 p-6">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-rose-800">
            <AlertCircle className="h-5 w-5" />
            Pagamentos Vencidos ({overduePayments.length})
          </h3>
          <div className="space-y-2">
            {overduePayments.slice(0, 5).map((payment) => (
              <div
                key={payment.id}
                className="flex cursor-pointer items-center justify-between rounded-2xl bg-white p-3 transition hover:shadow"
                onClick={() => navigateToPatientFinancial(payment.treatment.patientId)}
              >
                <div className="flex items-center gap-3">
                  <User className="h-4 w-4 text-slate-500" />
                  <div>
                    <p className="font-medium text-slate-900">
                      {payment.treatment.patient.fullName}
                    </p>
                    <p className="text-sm text-slate-600">
                      {payment.treatment.description} - Parcela {payment.installmentNumber}/{payment.totalInstallments}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-rose-600">{formatCurrency(payment.amount)}</p>
                  <p className="text-xs text-slate-500">Vencido em {formatDate(payment.dueDate)}</p>
                </div>
              </div>
            ))}
            {overduePayments.length > 5 && (
              <p className="mt-2 text-center text-sm text-slate-600">
                E mais {overduePayments.length - 5} pagamento(s) vencido(s)
              </p>
            )}
          </div>
        </div>
      )}

      {/* Filtros e Lista de Tratamentos */}
      <div className="app-panel-strong overflow-hidden rounded-[1.5rem]">
        <div className="border-b border-[rgba(15,118,110,0.12)] p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Todos os Tratamentos</h3>
            <div className="flex items-center gap-3">
              <Filter className="h-5 w-5 text-slate-700" />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="app-input w-auto rounded-xl px-3 py-2 text-sm font-semibold"
              >
                <option value="all">Todos</option>
                <option value="pending">Pendentes</option>
                <option value="in_progress">Em Andamento</option>
                <option value="completed">Concluídos</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          {treatments.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              <DollarSign className="mx-auto mb-3 h-12 w-12 text-slate-400" />
              <p>Nenhum tratamento encontrado</p>
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[rgba(15,118,110,0.12)] bg-[rgba(15,118,110,0.04)]">
                <tr>
                  <th className="p-4 font-semibold text-slate-900">Paciente</th>
                  <th className="p-4 font-semibold text-slate-900">Tratamento</th>
                  <th className="p-4 font-semibold text-slate-900">Valor Total</th>
                  <th className="p-4 font-semibold text-slate-900">Pago</th>
                  <th className="p-4 font-semibold text-slate-900">Pendente</th>
                  <th className="p-4 font-semibold text-slate-900">Parcelas</th>
                  <th className="p-4 font-semibold text-slate-900">Status</th>
                  <th className="p-4 font-semibold text-slate-900">Início</th>
                  <th className="p-4 font-semibold text-slate-900">Ações</th>
                </tr>
              </thead>
              <tbody>
                {treatments.map((treatment) => {
                  const paidAmount = treatment.payments
                    .filter(p => p.status === 'PAID')
                    .reduce((sum, p) => sum + parseFloat(p.amount), 0);
                  const pendingAmount = parseFloat(treatment.totalAmount) - paidAmount;
                  const paidCount = treatment.payments.filter(p => p.status === 'PAID').length;

                  return (
                    <tr
                      key={treatment.id}
                      className="cursor-pointer border-b border-[rgba(15,118,110,0.08)] transition hover:bg-[rgba(15,118,110,0.03)]"
                      onClick={() => navigateToPatientFinancial(treatment.patientId)}
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-slate-600" />
                          <span className="font-semibold text-slate-900">{treatment.patient.fullName}</span>
                        </div>
                      </td>
                      <td className="max-w-xs truncate p-4 text-slate-900">{treatment.description}</td>
                      <td className="p-4 font-semibold text-slate-900">{formatCurrency(treatment.totalAmount)}</td>
                      <td className="p-4 text-green-700 font-semibold">{formatCurrency(paidAmount)}</td>
                      <td className="p-4 text-amber-700 font-semibold">{formatCurrency(pendingAmount)}</td>
                      <td className="p-4">
                        <span className="font-medium text-slate-900">
                          {paidCount}/{treatment.payments.length}
                        </span>
                      </td>
                      <td className="p-4">{getStatusBadge(treatment.status)}</td>
                      <td className="p-4 text-slate-900">{formatDate(treatment.startDate)}</td>
                      <td className="p-4">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigateToPatientFinancial(treatment.patientId);
                          }}
                          className="text-sm font-semibold text-teal-700 hover:text-teal-800"
                        >
                          Ver Detalhes
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Dica */}
      <div className="rounded-[1.25rem] border border-teal-200 bg-teal-50 p-4">
        <p className="text-sm text-teal-800"> 
          💡 <strong>Dica:</strong> Para criar um novo tratamento ou registrar pagamentos, acesse o 
          prontuário do paciente e vá na aba "Financeiro".
        </p>
      </div>
    </section>
  );
};

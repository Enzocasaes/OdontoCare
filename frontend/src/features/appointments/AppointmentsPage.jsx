import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Eye, DollarSign, Search, X } from 'lucide-react';
import { api } from '../../services/api';
import { maskCurrency } from '../../utils/masks';
import { ConfirmDialog } from '../../components/ConfirmDialog';

export const AppointmentsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ patientId: '', dentistId: '', startAt: '', endAt: '', notes: '', amount: '' });
  const [message, setMessage] = useState('');
  const [patientSearch, setPatientSearch] = useState('');
  const [showPatientSuggestions, setShowPatientSuggestions] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const searchRef = useRef(null);

  const loadData = async () => {
    const startAt = new Date();
    startAt.setHours(0, 0, 0, 0);
    const endAt = new Date();
    endAt.setHours(23, 59, 59, 999);

    const [appointmentsResponse, patientsResponse, usersResponse] = await Promise.all([
      api.get('/appointments', { params: { startAt: startAt.toISOString(), endAt: endAt.toISOString() } }),
      api.get('/patients'),
      api.get('/users'),
    ]);

    setAppointments(appointmentsResponse.data);
    setPatients(patientsResponse.data);
    setUsers(usersResponse.data);
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    // Fecha as sugestões ao clicar fora
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowPatientSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredPatients = patients.filter(patient =>
    patient.fullName?.toLowerCase().includes(patientSearch.toLowerCase()) ||
    patient.cpf?.includes(patientSearch)
  );

  const selectPatient = (patient) => {
    setSelectedPatient(patient);
    setForm({ ...form, patientId: patient.id });
    setPatientSearch(patient.fullName);
    setShowPatientSuggestions(false);
  };

  const clearPatient = () => {
    setSelectedPatient(null);
    setForm({ ...form, patientId: '' });
    setPatientSearch('');
  };

  const createAppointment = async (event) => {
    event.preventDefault();
    setMessage('');

    if (!form.patientId || !form.dentistId || !form.startAt || !form.endAt || !form.amount) {
      setMessage('Selecione paciente, dentista, data inicial, data final e valor.');
      return;
    }

    try {
      const appointmentData = {
        ...form,
        status: 'SCHEDULED',
      };
      if (form.amount) {
        appointmentData.amount = parseFloat(form.amount.replace(/[^0-9,-]/g, '').replace(',', '.'));
      }
      await api.post('/appointments', appointmentData);
      setMessage('Consulta criada com sucesso.');
      // Clear all fields and UI state
      setForm({ patientId: '', dentistId: '', startAt: '', endAt: '', notes: '', amount: '' });
      setPatientSearch('');
      setSelectedPatient(null);
      setShowPatientSuggestions(false);
      await loadData();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Falha ao criar consulta.');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      await loadData();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Falha ao atualizar status.');
    }
  };

  const deleteAppointment = async (id) => {
    setMessage('');
    setDeleteTarget(appointments.find((appointment) => appointment.id === id) || null);
  };

  const confirmDeleteAppointment = async () => {
    if (!deleteTarget) {
      return;
    }

    console.log('Deleting appointment', deleteTarget.id);
    try {
      setMessage('Excluindo...');
      await api.delete(`/appointments/${deleteTarget.id}`);
      console.log('Delete response ok for', deleteTarget.id);
      setMessage('Consulta excluída com sucesso.');
      setDeleteTarget(null);
      await loadData();
    } catch (error) {
      console.error('Delete failed', error);
      setMessage(error.response?.data?.message || 'Falha ao excluir consulta.');
    }
  };

  const dentists = users.filter((user) => user.role === 'DENTIST');

  return (
    <section className="space-y-6">
      <header className="space-y-1">
        <h2 className="text-2xl font-bold">Agenda</h2>
        <p className="text-sm text-slate-500">Criar, confirmar, realizar e cancelar consultas</p>
      </header>

      <form onSubmit={createAppointment} className="grid gap-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-700 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {/* Row 1: Patient + Dentist */}
        <div className="relative col-span-full sm:col-span-1 md:col-span-2 lg:col-span-2" ref={searchRef}>
          <div className="relative">
            <input
              type="text"
              value={patientSearch}
              onChange={(e) => {
                setPatientSearch(e.target.value);
                setShowPatientSuggestions(true);
              }}
              onFocus={() => setShowPatientSuggestions(true)}
              placeholder="Pesquisar paciente..."
              className="w-full rounded-lg border border-slate-300 px-4 py-3 pr-20 text-sm dark:bg-slate-900"
            />
            <Search className="pointer-events-none absolute left-auto right-12 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            {selectedPatient && (
              <button
                type="button"
                onClick={clearPatient}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            )}
          </div>

          {showPatientSuggestions && patientSearch && (
            <div className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-slate-300 bg-white shadow-lg dark:border-slate-600 dark:bg-slate-800">
              {filteredPatients.length > 0 ? (
                filteredPatients.map((patient) => (
                  <button
                    key={patient.id}
                    type="button"
                    onClick={() => selectPatient(patient)}
                    className="w-full px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-700"
                  >
                    <p className="font-medium text-slate-900 dark:text-slate-100">{patient.fullName}</p>
                    {patient.cpf && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">CPF: {patient.cpf}</p>
                    )}
                  </button>
                ))
              ) : (
                <p className="px-3 py-2 text-sm text-slate-500">Nenhum paciente encontrado</p>
              )}
            </div>
          )}
        </div>

        <div className="sm:col-span-1 md:col-span-1 lg:col-span-1">
          <select value={form.dentistId} onChange={(event) => setForm({ ...form, dentistId: event.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm dark:bg-slate-900">
            <option value="">Dentista</option>
            {dentists.map((dentist) => (
              <option key={dentist.id} value={dentist.id}>
                {dentist.name}
              </option>
            ))}
          </select>
        </div>

        {/* Row 2: Start & End */}
        <div className="relative">
          <input type="datetime-local" value={form.startAt} onChange={(event) => setForm({ ...form, startAt: event.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm dark:bg-slate-900" />
          <Calendar className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        </div>
        <div className="relative">
          <input type="datetime-local" value={form.endAt} onChange={(event) => setForm({ ...form, endAt: event.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm dark:bg-slate-900" />
          <Calendar className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        </div>

        {/* Row 3: Notes + Amount */}
        <input value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder="Observações" className="col-span-full sm:col-span-1 md:col-span-2 lg:col-span-3 rounded-lg border border-slate-300 px-4 py-3 text-sm dark:bg-slate-900" />
        <div className="relative sm:col-span-1 md:col-span-1 lg:col-span-1">
          <input value={form.amount} onChange={(event) => setForm({ ...form, amount: maskCurrency(event.target.value) })} placeholder="Valor" required inputMode="decimal" className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm dark:bg-slate-900" />
          <DollarSign className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        </div>

        <button type="submit" className="col-span-full rounded-lg bg-cyan-600 px-4 py-3 font-medium text-white hover:bg-cyan-700 transition">Agendar consulta</button>
      </form>

      {message && <p className="text-sm text-emerald-600">{message}</p>}

      <div className="grid gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {appointments.map((appointment) => (
          <article key={appointment.id} className="w-full rounded-xl border border-slate-200 p-4 dark:border-slate-700">
            <p className="text-sm text-slate-500">{new Date(appointment.startAt).toLocaleString('pt-BR')}</p>
            <h3 className="font-semibold">{appointment.patient.fullName}</h3>
            <p className="text-sm">Dentista: {appointment.dentist.name}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-medium text-cyan-800 dark:bg-cyan-900/40 dark:text-cyan-200">
                {appointment.status}
              </span>
              <Link to={`/appointments/${appointment.id}`} className="flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1 text-xs text-white hover:bg-blue-700">
                <Eye size={14} />
                Detalhes
              </Link>
              <button type="button" onClick={() => updateStatus(appointment.id, 'CONFIRMED')} className="rounded-lg border border-slate-300 px-3 py-1 text-xs dark:border-slate-600">Confirmar</button>
              <button type="button" onClick={() => updateStatus(appointment.id, 'COMPLETED')} className="rounded-lg border border-slate-300 px-3 py-1 text-xs dark:border-slate-600">Concluir</button>
              <button type="button" onClick={() => updateStatus(appointment.id, 'CANCELED')} className="rounded-lg border border-rose-300 px-3 py-1 text-xs text-rose-600 dark:border-rose-800">Cancelar</button>
              <button type="button" onClick={() => deleteAppointment(appointment.id)} className="rounded-lg border border-red-300 px-3 py-1 text-xs text-red-600 dark:border-red-800">Excluir</button>
            </div>
          </article>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Excluir consulta"
        description="Essa ação é permanente e remove a consulta do sistema."
        confirmLabel="Confirmar exclusão"
        cancelLabel="Cancelar"
        onConfirm={confirmDeleteAppointment}
        onCancel={() => setDeleteTarget(null)}
      >
        {deleteTarget && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200">
            <p className="font-semibold">{deleteTarget.patient?.fullName}</p>
            <p>Dentista: {deleteTarget.dentist?.name}</p>
            <p>Data: {new Date(deleteTarget.startAt).toLocaleString('pt-BR')}</p>
            <p>ID: {deleteTarget.id}</p>
          </div>
        )}
      </ConfirmDialog>
    </section>
  );
};

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarDays, ChevronLeft, ChevronRight, Plus, X, Loader2, AlertCircle, Star, LogIn, LogOut, UserX, Pencil,
} from 'lucide-react';
import employeeService from '../../services/employeeService';
import { useNotification } from '../../hooks/useNotification';
import {
  toDateString, parseDate, todayString, addDays, startOfWeek, trimTime, nowTime,
  formatLongDate, formatShortWeekday, formatDayMonth,
} from '../../utils/dates';

const TABS = [
  { key: 'schedule', label: 'Schedule' },
  { key: 'attendance', label: 'Attendance' },
  { key: 'reviews', label: 'Reviews' },
];

const SHIFT_ROLES = ['waiter', 'cashier', 'kitchen', 'manager'];

const ROLE_STYLE = {
  waiter: 'bg-blue-50 text-blue-700 border-blue-200',
  cashier: 'bg-amber-50 text-amber-700 border-amber-200',
  kitchen: 'bg-rose-50 text-rose-700 border-rose-200',
  manager: 'bg-purple-50 text-purple-700 border-purple-200',
};

const ATTENDANCE_STATUS = {
  present: { label: 'Present', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  late: { label: 'Late', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  half_day: { label: 'Half day', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
  absent: { label: 'Absent', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

const inputClass =
  'w-full px-3 py-2.5 bg-gray-50 dark:bg-[#070D19] border border-gray-200 dark:border-gray-700 rounded-xl text-sm outline-none focus:border-emerald-500';

const isActiveEmployee = (e) => (e.status ? e.status === 'active' : (e.isActive ?? e.is_active) !== false);
const nameOf = (e) => e?.name || e?.fullName || e?.full_name || 'Employee';

// Only a starting suggestion; the manager can change it.
const guessRole = (position) => {
  const p = String(position || '').toLowerCase();
  if (/waiter|waitress|server/.test(p)) return 'waiter';
  if (/cashier/.test(p)) return 'cashier';
  if (/kitchen|chef|cook/.test(p)) return 'kitchen';
  if (/manager/.test(p)) return 'manager';
  return '';
};

// Keep only fields that have a value (empty times would fail validation).
const clean = (obj) => Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== '' && v !== null && v !== undefined));

export default function StaffScheduling() {
  const { showNotification } = useNotification();
  const mounted = useRef(true);

  const [tab, setTab] = useState('schedule');
  const [employees, setEmployees] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    employeeService
      .getEmployees({ limit: 200 })
      .then((list) => active && setEmployees(list))
      .catch((err) => active && setError(err.message || 'Could not load the employees.'))
      .finally(() => active && setLoadingEmployees(false));
    return () => {
      active = false;
    };
  }, []);

  const activeEmployees = useMemo(() => employees.filter(isActiveEmployee), [employees]);
  const employeeById = useMemo(() => new Map(employees.map((e) => [Number(e.id), e])), [employees]);

  return (
    <div className="max-w-6xl mx-auto space-y-5 pb-8 text-gray-900 dark:text-slate-100">
      <div>
        <h1 className="text-xl font-black flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-emerald-600" /> Staff Schedule
        </h1>
        <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Plan shifts, record who came to work, and keep performance reviews.</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Staff sections">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold border transition-colors cursor-pointer ${
              tab === t.key
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-white dark:bg-[#0B1426] text-gray-600 dark:text-slate-300 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-semibold">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <span className="break-words">{error}</span>
        </div>
      )}

      {loadingEmployees ? (
        <div className="bg-white dark:bg-[#0B1426] rounded-2xl p-10 text-center border border-gray-100 dark:border-gray-800 text-sm text-gray-400">Loading employees...</div>
      ) : tab === 'schedule' ? (
        <ScheduleTab employees={activeEmployees} onError={setError} showNotification={showNotification} />
      ) : tab === 'attendance' ? (
        <AttendanceTab employees={activeEmployees} employeeById={employeeById} onError={setError} showNotification={showNotification} />
      ) : (
        <ReviewsTab employees={employees} onError={setError} showNotification={showNotification} />
      )}
    </div>
  );
}

// =====================================================================
// SCHEDULE (week table)
// =====================================================================
function ScheduleTab({ employees, onError, showNotification }) {
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmShiftId, setConfirmShiftId] = useState(null);
  const [busyShiftId, setBusyShiftId] = useState(null);

  const [form, setForm] = useState(null); // { employee, date, startTime, endTime, role }
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const lastTimes = useRef({ startTime: '08:00', endTime: '16:00' });

  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)), [weekStart]);
  const from = toDateString(days[0]);
  const to = toDateString(days[6]);
  const today = todayString();

  const loadShifts = useCallback(async () => {
    setLoading(true);
    try {
      const list = await employeeService.getShifts({ from, to });
      setShifts(list);
    } catch (err) {
      onError(err.message || 'Could not load the shifts.');
    } finally {
      setLoading(false);
    }
  }, [from, to, onError]);

  useEffect(() => {
    loadShifts();
  }, [loadShifts]);

  const byEmployeeDay = useMemo(() => {
    const map = new Map();
    shifts.forEach((s) => {
      const key = `${s.employee_id}|${s.shift_date}`;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(s);
    });
    map.forEach((list) => list.sort((a, b) => String(a.start_time).localeCompare(String(b.start_time))));
    return map;
  }, [shifts]);

  const openAdd = (employee, date) => {
    setFormError('');
    setForm({ employee, date, ...lastTimes.current, role: guessRole(employee.position) });
  };

  useEffect(() => {
    if (!form) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !saving) setForm(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [form, saving]);

  const setField = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const submitShift = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (!form.startTime || !form.endTime) return setFormError('Choose a start and an end time.');
    if (form.endTime <= form.startTime) return setFormError('The end time must be after the start time.');

    // The server does not check overlaps, so check here.
    const existing = byEmployeeDay.get(`${form.employee.id}|${form.date}`) || [];
    const clash = existing.find((s) => form.startTime < trimTime(s.end_time) && form.endTime > trimTime(s.start_time));
    if (clash) {
      return setFormError(`This overlaps another shift (${trimTime(clash.start_time)}–${trimTime(clash.end_time)}).`);
    }

    setSaving(true);
    setFormError('');
    try {
      await employeeService.createShift(form.employee.id, {
        shiftDate: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
        ...(form.role ? { role: form.role } : {}),
      });
      lastTimes.current = { startTime: form.startTime, endTime: form.endTime };
      showNotification(`Shift added for ${nameOf(form.employee)}.`, 'success');
      setForm(null);
      await loadShifts();
    } catch (err) {
      setFormError(err.message || 'Could not add the shift.');
    } finally {
      setSaving(false);
    }
  };

  const deleteShift = async (shift) => {
    if (busyShiftId) return;
    setBusyShiftId(shift.id);
    try {
      await employeeService.deleteShift(shift.id);
      showNotification('Shift removed.', 'success');
      setConfirmShiftId(null);
      await loadShifts();
    } catch (err) {
      onError(err.message || 'Could not remove the shift.');
    } finally {
      setBusyShiftId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setWeekStart((w) => addDays(w, -7))} aria-label="Previous week" className="p-2.5 bg-white dark:bg-[#0B1426] border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
            <ChevronLeft size={16} />
          </button>
          <button type="button" onClick={() => setWeekStart(startOfWeek(new Date()))} className="px-4 py-2.5 bg-white dark:bg-[#0B1426] border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-bold hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
            This week
          </button>
          <button type="button" onClick={() => setWeekStart((w) => addDays(w, 7))} aria-label="Next week" className="p-2.5 bg-white dark:bg-[#0B1426] border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
            <ChevronRight size={16} />
          </button>
        </div>
        <p className="text-sm font-bold">
          {formatDayMonth(days[0])} – {formatDayMonth(days[6])}, {days[6].getFullYear()}
        </p>
      </div>

      {employees.length === 0 ? (
        <div className="bg-white dark:bg-[#0B1426] rounded-2xl p-10 text-center border border-gray-100 dark:border-gray-800 text-sm text-gray-500">No active employees yet.</div>
      ) : (
        <div className="bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-2xl overflow-x-auto" aria-busy={loading}>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 bg-white dark:bg-[#0B1426] text-left p-3 font-bold min-w-[10rem]">Employee</th>
                {days.map((d) => {
                  const key = toDateString(d);
                  return (
                    <th key={key} className={`p-3 text-center font-bold min-w-[9.5rem] border-l border-gray-100 dark:border-gray-800 ${key === today ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700' : ''}`}>
                      <span className="block">{formatShortWeekday(d)}</span>
                      <span className="block text-xs font-normal text-gray-500 dark:text-slate-400">{formatDayMonth(d)}</span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp.id} className="border-t border-gray-100 dark:border-gray-800">
                  <td className="sticky left-0 z-10 bg-white dark:bg-[#0B1426] p-3 align-top">
                    <p className="font-bold break-words">{nameOf(emp)}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400">{emp.position || '—'}</p>
                  </td>
                  {days.map((d) => {
                    const date = toDateString(d);
                    const cell = byEmployeeDay.get(`${emp.id}|${date}`) || [];
                    return (
                      <td key={date} className={`p-1.5 align-top border-l border-gray-100 dark:border-gray-800 ${date === today ? 'bg-emerald-50/50 dark:bg-emerald-950/10' : ''}`}>
                        <div className="space-y-1">
                          {cell.map((shift) =>
                            confirmShiftId === shift.id ? (
                              <div key={shift.id} className="flex items-center justify-between gap-1 text-xs rounded-lg px-2 py-1.5 border border-rose-200 bg-rose-50 text-rose-700">
                                <span className="font-semibold">Remove?</span>
                                <span className="flex gap-1">
                                  <button type="button" onClick={() => deleteShift(shift)} disabled={busyShiftId === shift.id} className="font-bold underline cursor-pointer">
                                    {busyShiftId === shift.id ? '...' : 'Yes'}
                                  </button>
                                  <button type="button" onClick={() => setConfirmShiftId(null)} className="font-bold underline cursor-pointer">No</button>
                                </span>
                              </div>
                            ) : (
                              <div key={shift.id} className={`flex items-center justify-between gap-1 text-xs rounded-lg px-2 py-1.5 border ${ROLE_STYLE[shift.role] || 'bg-gray-50 text-gray-700 border-gray-200'}`}>
                                <span>
                                  <span className="font-bold">{trimTime(shift.start_time)}–{trimTime(shift.end_time)}</span>
                                  <span className="block capitalize opacity-80">{shift.role}</span>
                                </span>
                                <button type="button" onClick={() => setConfirmShiftId(shift.id)} aria-label={`Remove shift ${trimTime(shift.start_time)} to ${trimTime(shift.end_time)}`} className="p-0.5 opacity-60 hover:opacity-100 cursor-pointer">
                                  <X size={12} />
                                </button>
                              </div>
                            )
                          )}
                          <button
                            type="button"
                            onClick={() => openAdd(emp, date)}
                            aria-label={`Add a shift for ${nameOf(emp)} on ${formatLongDate(date)}`}
                            className="w-full flex items-center justify-center py-1 rounded-lg border border-dashed border-gray-200 dark:border-gray-700 text-gray-400 hover:text-emerald-600 hover:border-emerald-300 cursor-pointer"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {form && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !saving) setForm(null);
          }}
        >
          <form
            onSubmit={submitShift}
            role="dialog"
            aria-modal="true"
            aria-label="Add shift"
            noValidate
            className="bg-white dark:bg-[#0B1426] rounded-2xl w-full max-w-sm shadow-xl border border-gray-100 dark:border-gray-800"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800">
              <div>
                <h2 className="text-lg font-black">Add shift</h2>
                <p className="text-sm text-gray-500 dark:text-slate-400">{nameOf(form.employee)} · {formatLongDate(form.date)}</p>
              </div>
              <button type="button" onClick={() => setForm(null)} disabled={saving} aria-label="Close" className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              {formError && (
                <div role="alert" className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-semibold">{formError}</div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="shift-start" className="block text-sm font-bold mb-1">Start</label>
                  <input id="shift-start" type="time" value={form.startTime} onChange={setField('startTime')} className={inputClass} />
                </div>
                <div>
                  <label htmlFor="shift-end" className="block text-sm font-bold mb-1">End</label>
                  <input id="shift-end" type="time" value={form.endTime} onChange={setField('endTime')} className={inputClass} />
                </div>
              </div>
              <div>
                <label htmlFor="shift-role" className="block text-sm font-bold mb-1">Working as</label>
                <select id="shift-role" value={form.role} onChange={setField('role')} className={inputClass}>
                  <option value="">Automatic (from the job title)</option>
                  {SHIFT_ROLES.map((r) => (
                    <option key={r} value={r} className="capitalize">{r.charAt(0).toUpperCase() + r.slice(1)}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 px-5 py-4 border-t border-gray-100 dark:border-gray-800">
              <button type="button" onClick={() => setForm(null)} disabled={saving} className="px-4 py-2.5 rounded-xl text-sm font-bold border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">Cancel</button>
              <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-2 disabled:opacity-60 cursor-pointer">
                {saving && <Loader2 size={14} className="animate-spin" />} Add shift
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// =====================================================================
// ATTENDANCE (one day)
// =====================================================================
function AttendanceTab({ employees, employeeById, onError, showNotification }) {
  const [date, setDate] = useState(todayString());
  const [dayShifts, setDayShifts] = useState([]);
  const [extraIds, setExtraIds] = useState([]);
  const [records, setRecords] = useState({}); // employeeId -> attendance row or null
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [addSelect, setAddSelect] = useState('');

  const [form, setForm] = useState(null); // { employee, checkIn, checkOut, status, notes }
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const isToday = date === todayString();

  const rosterIds = useMemo(() => {
    const scheduled = dayShifts.map((s) => Number(s.employee_id));
    return [...new Set([...scheduled, ...extraIds])];
  }, [dayShifts, extraIds]);

  const rosterKey = rosterIds.join(',');

  // who is scheduled on this day
  useEffect(() => {
    let active = true;
    setLoading(true);
    employeeService
      .getShifts({ date })
      .then((list) => active && setDayShifts(list))
      .catch((err) => active && onError(err.message || 'Could not load the shifts.'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [date, onError]);

  const loadRecords = useCallback(async () => {
    if (rosterIds.length === 0) {
      setRecords({});
      return;
    }
    const results = await Promise.allSettled(rosterIds.map((id) => employeeService.getAttendance(id, { from: date, to: date })));
    const next = {};
    rosterIds.forEach((id, i) => {
      next[id] = results[i].status === 'fulfilled' ? results[i].value[0] || null : null;
    });
    setRecords(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rosterKey, date]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  // Send the whole record: the server replaces it, and empty times are cleared.
  const save = async (employeeId, patch) => {
    const existing = records[employeeId];
    const payload = clean({
      date,
      status: patch.status ?? existing?.status ?? 'present',
      checkIn: patch.checkIn !== undefined ? patch.checkIn : trimTime(existing?.check_in),
      checkOut: patch.checkOut !== undefined ? patch.checkOut : trimTime(existing?.check_out),
      notes: patch.notes !== undefined ? patch.notes : existing?.notes,
    });
    await employeeService.recordAttendance(employeeId, payload);
    await loadRecords();
  };

  const quick = async (employeeId, patch) => {
    if (busyId) return;
    setBusyId(employeeId);
    try {
      await save(employeeId, patch);
    } catch (err) {
      onError(err.message || 'Could not save the attendance.');
    } finally {
      setBusyId(null);
    }
  };

  const openEdit = (employee) => {
    const rec = records[employee.id];
    setFormError('');
    setForm({
      employee,
      checkIn: trimTime(rec?.check_in),
      checkOut: trimTime(rec?.check_out),
      status: rec?.status || 'present',
      notes: rec?.notes || '',
    });
  };

  useEffect(() => {
    if (!form) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !saving) setForm(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [form, saving]);

  const setField = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const submitEdit = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (form.checkIn && form.checkOut && form.checkOut < form.checkIn) {
      return setFormError('The check-out time cannot be before the check-in time.');
    }
    setSaving(true);
    setFormError('');
    try {
      await save(form.employee.id, { status: form.status, checkIn: form.checkIn, checkOut: form.checkOut, notes: form.notes.trim() });
      showNotification(`Attendance saved for ${nameOf(form.employee)}.`, 'success');
      setForm(null);
    } catch (err) {
      setFormError(err.message || 'Could not save the attendance.');
    } finally {
      setSaving(false);
    }
  };

  const addExtra = () => {
    const id = Number(addSelect);
    if (id && !rosterIds.includes(id)) setExtraIds((prev) => [...prev, id]);
    setAddSelect('');
  };

  const counts = useMemo(() => {
    const result = { present: 0, late: 0, half_day: 0, absent: 0, none: 0 };
    rosterIds.forEach((id) => {
      const rec = records[id];
      if (rec && result[rec.status] !== undefined) result[rec.status] += 1;
      else result.none += 1;
    });
    return result;
  }, [rosterIds, records]);

  const shiftsOf = (id) => dayShifts.filter((s) => Number(s.employee_id) === id).sort((a, b) => String(a.start_time).localeCompare(String(b.start_time)));
  const addable = employees.filter((e) => !rosterIds.includes(Number(e.id)));

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <label htmlFor="att-date" className="block text-sm font-bold mb-1">Date</label>
          <input id="att-date" type="date" value={date} max={todayString()} onChange={(e) => e.target.value && setDate(e.target.value)} className={`${inputClass} w-auto`} />
        </div>
        <p className="text-sm text-gray-500 dark:text-slate-400">{formatLongDate(date)}</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          ['Present', counts.present, 'text-emerald-600'],
          ['Late', counts.late, 'text-amber-600'],
          ['Half day', counts.half_day, 'text-blue-600'],
          ['Absent', counts.absent, 'text-rose-600'],
          ['Not recorded', counts.none, 'text-gray-500'],
        ].map(([label, value, cls]) => (
          <div key={label} className="bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-2xl p-3">
            <p className="text-xs text-gray-500 dark:text-slate-400">{label}</p>
            <p className={`text-2xl font-black ${cls}`}>{value}</p>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="bg-white dark:bg-[#0B1426] rounded-2xl p-8 text-center border border-gray-100 dark:border-gray-800 text-sm text-gray-400">Loading...</div>
      ) : rosterIds.length === 0 ? (
        <div className="bg-white dark:bg-[#0B1426] rounded-2xl p-8 text-center border border-gray-100 dark:border-gray-800 text-sm text-gray-500 dark:text-slate-400">
          Nobody is scheduled on this day. Add a shift in the Schedule tab, or add an employee below.
        </div>
      ) : (
        <div className="bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-2xl divide-y divide-gray-100 dark:divide-gray-800">
          {rosterIds.map((id) => {
            const emp = employeeById.get(id) || { id, name: `Employee ${id}` };
            const rec = records[id];
            const meta = rec ? ATTENDANCE_STATUS[rec.status] : null;
            const busy = busyId === id;
            const sh = shiftsOf(id);
            return (
              <div key={id} className="p-4 flex items-center justify-between gap-3 flex-wrap">
                <div className="min-w-0">
                  <p className="font-bold break-words">{nameOf(emp)}</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400">
                    {sh.length ? `Scheduled ${sh.map((s) => `${trimTime(s.start_time)}–${trimTime(s.end_time)}`).join(', ')}` : 'Not scheduled'}
                  </p>
                  {rec && (
                    <p className="text-sm mt-1">
                      {rec.check_in ? `In ${trimTime(rec.check_in)}` : 'No check-in'}
                      {rec.check_out ? ` · Out ${trimTime(rec.check_out)}` : ''}
                      {rec.notes ? ` · ${rec.notes}` : ''}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-sm font-bold px-3 py-1 rounded-full border ${meta ? meta.cls : 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                    {meta ? meta.label : 'Not recorded'}
                  </span>
                  {isToday && (
                    <>
                      <button type="button" onClick={() => quick(id, { checkIn: nowTime(), status: rec && rec.status !== 'absent' ? rec.status : 'present' })} disabled={busy || Boolean(rec?.check_in && rec.status !== 'absent')} className="px-3 py-1.5 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed">
                        <LogIn size={14} /> Check in
                      </button>
                      <button type="button" onClick={() => quick(id, { checkOut: nowTime() })} disabled={busy || !rec?.check_in || Boolean(rec?.check_out)} className="px-3 py-1.5 rounded-xl text-sm font-bold border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-1.5 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed">
                        <LogOut size={14} /> Check out
                      </button>
                    </>
                  )}
                  <button type="button" onClick={() => quick(id, { status: 'absent', checkIn: '', checkOut: '' })} disabled={busy || rec?.status === 'absent'} className="px-3 py-1.5 rounded-xl text-sm font-bold border border-rose-200 text-rose-600 hover:bg-rose-50 flex items-center gap-1.5 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed">
                    <UserX size={14} /> Absent
                  </button>
                  <button type="button" onClick={() => openEdit(emp)} disabled={busy} aria-label={`Edit attendance of ${nameOf(emp)}`} className="p-2 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                    <Pencil size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {addable.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <select value={addSelect} onChange={(e) => setAddSelect(e.target.value)} aria-label="Add an employee who was not scheduled" className={`${inputClass} w-auto min-w-[14rem]`}>
            <option value="">Add an employee who was not scheduled...</option>
            {addable.map((e) => (
              <option key={e.id} value={e.id}>{nameOf(e)}</option>
            ))}
          </select>
          <button type="button" onClick={addExtra} disabled={!addSelect} className="px-4 py-2.5 rounded-xl text-sm font-bold border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed">Add</button>
        </div>
      )}

      {form && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !saving) setForm(null);
          }}
        >
          <form onSubmit={submitEdit} role="dialog" aria-modal="true" aria-label="Edit attendance" noValidate className="bg-white dark:bg-[#0B1426] rounded-2xl w-full max-w-sm shadow-xl border border-gray-100 dark:border-gray-800">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800">
              <div>
                <h2 className="text-lg font-black">Attendance</h2>
                <p className="text-sm text-gray-500 dark:text-slate-400">{nameOf(form.employee)} · {formatLongDate(date)}</p>
              </div>
              <button type="button" onClick={() => setForm(null)} disabled={saving} aria-label="Close" className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"><X size={18} /></button>
            </div>
            <div className="p-5 space-y-4">
              {formError && <div role="alert" className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-semibold">{formError}</div>}
              <div>
                <label htmlFor="att-status" className="block text-sm font-bold mb-1">Status</label>
                <select id="att-status" value={form.status} onChange={setField('status')} className={inputClass}>
                  {Object.entries(ATTENDANCE_STATUS).map(([key, meta]) => (
                    <option key={key} value={key}>{meta.label}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="att-in" className="block text-sm font-bold mb-1">Check-in</label>
                  <input id="att-in" type="time" value={form.checkIn} onChange={setField('checkIn')} className={inputClass} />
                </div>
                <div>
                  <label htmlFor="att-out" className="block text-sm font-bold mb-1">Check-out</label>
                  <input id="att-out" type="time" value={form.checkOut} onChange={setField('checkOut')} className={inputClass} />
                </div>
              </div>
              <div>
                <label htmlFor="att-notes" className="block text-sm font-bold mb-1">Notes <span className="font-normal text-gray-400">(optional)</span></label>
                <input id="att-notes" type="text" maxLength={1000} value={form.notes} onChange={setField('notes')} className={inputClass} />
              </div>
            </div>
            <div className="flex justify-end gap-2 px-5 py-4 border-t border-gray-100 dark:border-gray-800">
              <button type="button" onClick={() => setForm(null)} disabled={saving} className="px-4 py-2.5 rounded-xl text-sm font-bold border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">Cancel</button>
              <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-2 disabled:opacity-60 cursor-pointer">
                {saving && <Loader2 size={14} className="animate-spin" />} Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// =====================================================================
// REVIEWS
// =====================================================================
function Stars({ value, size = 16 }) {
  return (
    <span className="inline-flex" aria-label={`${value} out of 5`} role="img">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} className={n <= value ? 'text-amber-400 fill-amber-400' : 'text-gray-300'} />
      ))}
    </span>
  );
}

function ReviewsTab({ employees, onError, showNotification }) {
  const [employeeId, setEmployeeId] = useState('');
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);

  const [rating, setRating] = useState(0);
  const [reviewDate, setReviewDate] = useState(todayString());
  const [comments, setComments] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const latest = useRef('');

  useEffect(() => {
    latest.current = employeeId;
    setReviews([]);
    setFormError('');
    if (!employeeId) return undefined;
    let active = true;
    setLoading(true);
    employeeService
      .getReviews(employeeId)
      .then((list) => active && latest.current === employeeId && setReviews(list))
      .catch((err) => active && onError(err.message || 'Could not load the reviews.'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [employeeId, onError]);

  const average = reviews.length ? reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length : 0;

  const submit = async (e) => {
    e.preventDefault();
    if (saving || !employeeId) return;
    if (rating < 1) return setFormError('Choose a rating from 1 to 5 stars.');
    setSaving(true);
    setFormError('');
    try {
      const created = await employeeService.addReview(employeeId, {
        rating,
        reviewDate,
        ...(comments.trim() ? { comments: comments.trim() } : {}),
      });
      if (created) setReviews((prev) => [created, ...prev]);
      setRating(0);
      setComments('');
      showNotification('Review added.', 'success');
    } catch (err) {
      setFormError(err.message || 'Could not add the review.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="max-w-sm">
        <label htmlFor="rev-employee" className="block text-sm font-bold mb-1">Employee</label>
        <select id="rev-employee" value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} className={inputClass}>
          <option value="">Choose an employee</option>
          {employees.map((e) => (
            <option key={e.id} value={e.id}>{nameOf(e)}{e.position ? ` — ${e.position}` : ''}</option>
          ))}
        </select>
      </div>

      {!employeeId ? (
        <div className="bg-white dark:bg-[#0B1426] rounded-2xl p-8 text-center border border-dashed border-gray-200 dark:border-gray-700 text-sm text-gray-500 dark:text-slate-400">
          Choose an employee to see and add performance reviews.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          <form onSubmit={submit} noValidate className="lg:col-span-2 bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-2xl p-5 space-y-4 self-start">
            <h2 className="font-black">New review</h2>
            {formError && <div role="alert" className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-semibold">{formError}</div>}
            <div>
              <p className="text-sm font-bold mb-1">Rating</p>
              <div className="flex gap-1" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => setRating(n)} className="p-1 cursor-pointer">
                    <Star size={28} className={n <= rating ? 'text-amber-400 fill-amber-400' : 'text-gray-300'} />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label htmlFor="rev-date" className="block text-sm font-bold mb-1">Review date</label>
              <input id="rev-date" type="date" value={reviewDate} max={todayString()} onChange={(e) => setReviewDate(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label htmlFor="rev-comments" className="block text-sm font-bold mb-1">Comments <span className="font-normal text-gray-400">(optional)</span></label>
              <textarea id="rev-comments" rows={3} maxLength={2000} value={comments} onChange={(e) => setComments(e.target.value)} className={`${inputClass} resize-none`} />
            </div>
            <button type="submit" disabled={saving} className="w-full px-5 py-2.5 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer">
              {saving && <Loader2 size={14} className="animate-spin" />} Add review
            </button>
          </form>

          <div className="lg:col-span-3 space-y-3">
            {reviews.length > 0 && (
              <div className="bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-2xl p-4 flex items-center gap-3">
                <span className="text-3xl font-black">{average.toFixed(1)}</span>
                <div>
                  <Stars value={Math.round(average)} />
                  <p className="text-xs text-gray-500 dark:text-slate-400">{reviews.length} review{reviews.length === 1 ? '' : 's'}</p>
                </div>
              </div>
            )}
            {loading ? (
              <p className="text-sm text-gray-400 p-4">Loading reviews...</p>
            ) : reviews.length === 0 ? (
              <div className="bg-white dark:bg-[#0B1426] rounded-2xl p-8 text-center border border-gray-100 dark:border-gray-800 text-sm text-gray-500 dark:text-slate-400">No reviews yet.</div>
            ) : (
              reviews.map((r) => (
                <div key={r.id} className="bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-2xl p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-3">
                    <Stars value={Number(r.rating)} />
                    <span className="text-xs text-gray-500 dark:text-slate-400">{r.review_date ? formatLongDate(r.review_date) : ''}</span>
                  </div>
                  {r.comments && <p className="text-sm break-words">{r.comments}</p>}
                  {r.reviewer_name && <p className="text-xs text-gray-500 dark:text-slate-400">By {r.reviewer_name}</p>}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, RefreshCw, AlertCircle } from 'lucide-react';
import employeeService from '../../services/employeeService';
import { addDays, toDateString, todayString, trimTime, formatLongDate } from '../../utils/dates';

const ROLE_STYLE = {
  waiter: 'bg-blue-50 text-blue-700 border-blue-200',
  cashier: 'bg-amber-50 text-amber-700 border-amber-200',
  kitchen: 'bg-rose-50 text-rose-700 border-rose-200',
  manager: 'bg-purple-50 text-purple-700 border-purple-200',
};

export default function MyShifts() {
  const mounted = useRef(true);
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const today = todayString();
      const list = await employeeService.getMyShifts({
        from: toDateString(addDays(today, -7)),
        to: toDateString(addDays(today, 30)),
      });
      if (mounted.current) setShifts(list);
    } catch (err) {
      if (mounted.current) {
        setError(
          err?.code === 'EMPLOYEE_NOT_FOUND'
            ? 'Your account is not linked to an employee profile yet. Please ask a manager.'
            : err.message || 'Could not load your shifts.'
        );
      }
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const today = todayString();

  const { upcoming, past } = useMemo(() => {
    const key = (s) => `${s.shift_date} ${s.start_time}`;
    const up = shifts.filter((s) => s.shift_date >= today).sort((a, b) => key(a).localeCompare(key(b)));
    const old = shifts.filter((s) => s.shift_date < today).sort((a, b) => key(b).localeCompare(key(a)));
    return { upcoming: up, past: old };
  }, [shifts, today]);

  const renderShift = (s) => (
    <div key={s.id} className="p-4 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="font-bold">
          {formatLongDate(s.shift_date)}
          {s.shift_date === today && (
            <span className="ml-2 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">Today</span>
          )}
        </p>
        <p className="text-sm text-gray-600 dark:text-slate-300">
          {trimTime(s.start_time)} – {trimTime(s.end_time)}
        </p>
      </div>
      <span className={`shrink-0 text-sm font-bold px-3 py-1 rounded-full border capitalize ${ROLE_STYLE[s.role] || 'bg-gray-50 text-gray-700 border-gray-200'}`}>
        {s.role}
      </span>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto space-y-5 pb-8 text-gray-900 dark:text-slate-100">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-black flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-emerald-600" /> My Shifts
          </h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Your schedule for the next 30 days.</p>
        </div>
        <button
          type="button"
          onClick={load}
          aria-label="Refresh"
          className="p-2.5 bg-white dark:bg-[#0B1426] border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-semibold">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <span className="break-words">{error}</span>
        </div>
      )}

      {loading ? (
        <div className="bg-white dark:bg-[#0B1426] rounded-2xl p-10 text-center border border-gray-100 dark:border-gray-800 text-sm text-gray-400">
          Loading...
        </div>
      ) : (
        !error && (
          <>
            <section aria-labelledby="up-title" className="space-y-2">
              <h2 id="up-title" className="font-black">Upcoming</h2>
              {upcoming.length === 0 ? (
                <div className="bg-white dark:bg-[#0B1426] rounded-2xl p-8 text-center border border-gray-100 dark:border-gray-800 text-sm text-gray-500 dark:text-slate-400">
                  You have no upcoming shifts.
                </div>
              ) : (
                <div className="bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-2xl divide-y divide-gray-100 dark:divide-gray-800">
                  {upcoming.map(renderShift)}
                </div>
              )}
            </section>

            {past.length > 0 && (
              <section aria-labelledby="past-title" className="space-y-2">
                <h2 id="past-title" className="font-black">Last 7 days</h2>
                <div className="bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-2xl divide-y divide-gray-100 dark:divide-gray-800 opacity-80">
                  {past.map(renderShift)}
                </div>
              </section>
            )}
          </>
        )
      )}
    </div>
  );
}
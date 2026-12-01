import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, Users, RefreshCw, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import reservationService from '../../services/reservationService';
import settingsService from '../../services/settingsService';
import { useAuth } from '../../hooks/useAuth';
import { useNotification } from '../../hooks/useNotification';
import usePolling from '../../hooks/usePolling';

const SLOT_STEP_MINUTES = 30;
const MAX_ADVANCE_DAYS = 180; // same limit as the server
const MAX_GUESTS = 20;

const STATUS_META = {
  pending: { label: 'Awaiting confirmation', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  confirmed: { label: 'Confirmed', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  seated: { label: 'Seated', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
  cancelled: { label: 'Cancelled', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
  no_show: { label: 'No show', cls: 'bg-gray-100 text-gray-600 border-gray-200' },
};

const TABS = [
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'history', label: 'History' },
];

// ---------- date / time helpers (all in the customer's local time) ----------
const pad = (n) => String(n).padStart(2, '0');
const toInputDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayInput = () => toInputDate(new Date());
const inDaysInput = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toInputDate(d);
};

const dateOnly = (value) => String(value || '').slice(0, 10);

const formatDate = (value) => {
  const [y, m, d] = dateOnly(value).split('-').map(Number);
  if (!y || !m || !d) return '';
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const formatTime = (value) => {
  const [h, m] = String(value || '').split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return '';
  return new Date(2000, 0, 1, h, m).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
};

const toMinutes = (value) => {
  const [h, m] = String(value || '').split(':').map(Number);
  return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : null;
};

const minutesToTime = (total) => `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;

// Start times between opening and closing, every 30 minutes.
const buildSlots = (openingTime, closingTime) => {
  const open = toMinutes(openingTime);
  const close = toMinutes(closingTime);
  if (open === null || close === null) return null; // hours unknown: the page falls back to a time field
  const end = close > open ? close : 24 * 60; // closing after midnight: offer slots until 23:30
  const slots = [];
  for (let t = open; t < end; t += SLOT_STEP_MINUTES) slots.push(minutesToTime(t));
  return slots;
};

const nowMinutes = () => {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
};

const inputClass =
  'w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-emerald-500';

export default function Reservations() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { showNotification } = useNotification();

  const mounted = useRef(true);
  const [info, setInfo] = useState(null);

  const [date, setDate] = useState(todayInput());
  const [time, setTime] = useState('');
  const [guests, setGuests] = useState('2');
  const [request, setRequest] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [justBooked, setJustBooked] = useState(null);

  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState('');
  const [tab, setTab] = useState('upcoming');
  const [confirmCancelId, setConfirmCancelId] = useState(null);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // Opening hours and phone number come from the restaurant settings.
  useEffect(() => {
    let active = true;
    settingsService
      .getPublicSettings()
      .then((data) => {
        if (active) setInfo(data || null);
      })
      .catch(() => {
        // the page still works without them
      });
    return () => {
      active = false;
    };
  }, []);

  const loadReservations = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
      setListError('');
    }
    try {
      const list = await reservationService.getMyReservations({ limit: 50 });
      if (mounted.current) setReservations(list);
    } catch (err) {
      if (mounted.current && !silent) setListError(err.message || 'Could not load your reservations.');
    } finally {
      if (mounted.current && !silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadReservations();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated, loadReservations]);

  // The restaurant confirms requests by hand, so keep the list fresh.
  usePolling(() => loadReservations({ silent: true }), isAuthenticated ? 30000 : null);

  // ---------- booking form ----------
  const allSlots = useMemo(() => buildSlots(info?.openingTime, info?.closingTime), [info]);

  const availableSlots = useMemo(() => {
    if (!allSlots) return null;
    if (date !== todayInput()) return allSlots;
    const now = nowMinutes();
    return allSlots.filter((slot) => toMinutes(slot) > now);
  }, [allSlots, date]);

  // A time chosen for another day may not be valid for the new date.
  useEffect(() => {
    if (availableSlots && time && !availableSlots.includes(time)) setTime('');
  }, [availableSlots, time]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setFormError('');
    setJustBooked(null);

    if (!date || !time) {
      setFormError('Please choose a date and a time.');
      return;
    }
    const guestCount = Number(guests);
    if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > MAX_GUESTS) {
      setFormError(`Choose between 1 and ${MAX_GUESTS} guests.`);
      return;
    }

    setSubmitting(true);
    try {
      const created = await reservationService.createReservation({
        date,
        time,
        guests: guestCount,
        ...(request.trim() ? { specialRequest: request.trim() } : {}),
      });
      setJustBooked(created);
      setRequest('');
      setTime('');
      showNotification('Reservation request sent.', 'success');
      await loadReservations({ silent: true });
      setTab('upcoming');
    } catch (err) {
      setFormError(
        err?.code === 'NO_TABLE_AVAILABLE'
          ? 'Sorry, no table is free for that date, time and number of guests. Please try another time.'
          : err.message || 'We could not make the reservation. Please try again.'
      );
    } finally {
      if (mounted.current) setSubmitting(false);
    }
  };

  // ---------- my reservations ----------
  const { upcoming, history } = useMemo(() => {
    const today = todayInput();
    const sortKey = (r) => `${dateOnly(r.date)} ${r.time || ''}`;
    const up = [];
    const past = [];
    reservations.forEach((r) => {
      if (['pending', 'confirmed'].includes(r.status) && dateOnly(r.date) >= today) up.push(r);
      else past.push(r);
    });
    up.sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
    past.sort((a, b) => sortKey(b).localeCompare(sortKey(a)));
    return { upcoming: up, history: past };
  }, [reservations]);

  const visible = tab === 'upcoming' ? upcoming : history;

  const handleCancel = async (reservation) => {
    if (busyId) return;
    setBusyId(reservation.id);
    try {
      await reservationService.cancelMyReservation(reservation.id);
      showNotification(`Reservation ${reservation.reference} cancelled.`, 'success');
      await loadReservations({ silent: true });
    } catch (err) {
      showNotification(err.message || 'We could not cancel this reservation.', 'error');
    } finally {
      if (mounted.current) {
        setBusyId(null);
        setConfirmCancelId(null);
      }
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl border border-gray-100 shadow-sm text-center space-y-3">
        <Calendar className="w-8 h-8 text-emerald-600 mx-auto" />
        <h1 className="text-xl font-extrabold text-gray-900">Book a table</h1>
        <p className="text-sm text-gray-500">Please sign in to reserve a table and see your reservations.</p>
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-5 py-2.5 rounded-xl cursor-pointer"
        >
          Sign in
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-8">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Book a table</h1>
        <p className="text-sm text-gray-500">
          Choose when you would like to visit. The restaurant will confirm your request.
        </p>
      </div>

      {/* ---------- booking form ---------- */}
      <form onSubmit={handleSubmit} noValidate className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-4">
        {formError && (
          <div role="alert" className="flex items-start gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-semibold">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <span className="break-words">{formError}</span>
          </div>
        )}

        {justBooked && (
          <div role="status" className="flex items-start gap-2 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm">
            <CheckCircle2 size={16} className="shrink-0 mt-0.5 text-emerald-600" />
            <span>
              <span className="font-bold">Request received ({justBooked.reference}).</span> {formatDate(justBooked.date)} at{' '}
              {formatTime(justBooked.time)} for {justBooked.guests} guest{justBooked.guests > 1 ? 's' : ''}. The status
              below changes to “Confirmed” once the restaurant approves it.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="res-date" className="flex items-center gap-1.5 text-sm font-bold text-gray-700 mb-1">
              <Calendar size={14} /> Date
            </label>
            <input
              id="res-date"
              type="date"
              value={date}
              min={todayInput()}
              max={inDaysInput(MAX_ADVANCE_DAYS)}
              onChange={(e) => setDate(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="res-time" className="flex items-center gap-1.5 text-sm font-bold text-gray-700 mb-1">
              <Clock size={14} /> Time
            </label>
            {availableSlots ? (
              <select id="res-time" value={time} onChange={(e) => setTime(e.target.value)} className={inputClass}>
                <option value="">{availableSlots.length ? 'Choose a time' : 'No times left today'}</option>
                {availableSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {formatTime(slot)}
                  </option>
                ))}
              </select>
            ) : (
              <input id="res-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} className={inputClass} />
            )}
          </div>

          <div>
            <label htmlFor="res-guests" className="flex items-center gap-1.5 text-sm font-bold text-gray-700 mb-1">
              <Users size={14} /> Guests
            </label>
            <select id="res-guests" value={guests} onChange={(e) => setGuests(e.target.value)} className={inputClass}>
              {Array.from({ length: MAX_GUESTS }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'guest' : 'guests'}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="res-request" className="block text-sm font-bold text-gray-700 mb-1">
            Special request <span className="font-normal text-gray-400">(optional)</span>
          </label>
          <textarea
            id="res-request"
            value={request}
            onChange={(e) => setRequest(e.target.value)}
            rows={2}
            maxLength={1000}
            placeholder="Birthday, high chair, window seat..."
            className={`${inputClass} resize-none`}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-gray-500">
            {info?.phone ? `For groups of more than ${MAX_GUESTS}, please call ${info.phone}.` : `For groups of more than ${MAX_GUESTS}, please contact the restaurant.`}
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-bold px-6 py-2.5 rounded-xl cursor-pointer disabled:cursor-not-allowed"
          >
            {submitting && <Loader2 size={14} className="animate-spin" />}
            {submitting ? 'Sending...' : 'Request reservation'}
          </button>
        </div>
      </form>

      {/* ---------- my reservations ---------- */}
      <section className="space-y-3" aria-labelledby="my-reservations">
        <div className="flex items-center justify-between gap-3">
          <h2 id="my-reservations" className="text-lg font-bold text-gray-900">
            My reservations
          </h2>
          <button
            type="button"
            onClick={() => loadReservations()}
            aria-label="Refresh reservations"
            className="p-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 cursor-pointer"
          >
            <RefreshCw size={16} className="text-gray-600" />
          </button>
        </div>

        <div className="flex gap-2" role="tablist" aria-label="Filter reservations">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-2 rounded-full text-sm font-semibold border transition-colors cursor-pointer ${
                tab === t.key
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
              }`}
            >
              {t.label} ({t.key === 'upcoming' ? upcoming.length : history.length})
            </button>
          ))}
        </div>

        {listError && (
          <div role="alert" className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-semibold">
            {listError}
          </div>
        )}

        {loading ? (
          <div className="space-y-3" aria-busy="true">
            {[0, 1].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-5 border border-gray-100 animate-pulse space-y-3">
                <div className="h-4 bg-gray-100 rounded w-1/3" />
                <div className="h-3 bg-gray-100 rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-gray-100 text-sm text-gray-500">
            {tab === 'upcoming' ? 'You have no upcoming reservations.' : 'No past reservations yet.'}
          </div>
        ) : (
          <div className="space-y-3">
            {visible.map((r) => {
              const meta = STATUS_META[r.status] || { label: r.statusLabel || r.status, cls: 'bg-gray-100 text-gray-600 border-gray-200' };
              const cancellable = ['pending', 'confirmed'].includes(r.status);
              const confirming = confirmCancelId === r.id;
              const busy = busyId === r.id;
              return (
                <div key={r.id} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-extrabold text-gray-900">{formatDate(r.date)}</p>
                      <p className="text-sm text-gray-600">
                        {formatTime(r.time)} · {r.guests} guest{r.guests > 1 ? 's' : ''}
                        {r.tableName ? ` · ${r.tableName}` : ''}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">{r.reference}</p>
                    </div>
                    <span className={`shrink-0 text-sm font-bold px-3 py-1 rounded-full border ${meta.cls}`}>{meta.label}</span>
                  </div>

                  {r.specialRequest && <p className="text-sm text-gray-600 bg-gray-50 rounded-xl p-3 break-words">Note: {r.specialRequest}</p>}

                  {cancellable && (
                    <div className="flex flex-wrap items-center gap-2">
                      {confirming ? (
                        <>
                          <span className="text-sm font-semibold mr-1">Cancel this reservation?</span>
                          <button
                            type="button"
                            onClick={() => handleCancel(r)}
                            disabled={busy}
                            className="px-4 py-2 rounded-xl text-sm font-bold bg-rose-600 hover:bg-rose-700 text-white flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
                          >
                            {busy && <Loader2 size={14} className="animate-spin" />}
                            Yes, cancel it
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            disabled={busy}
                            className="px-4 py-2 rounded-xl text-sm font-bold border border-gray-200 hover:bg-gray-50 cursor-pointer"
                          >
                            Keep it
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(r.id)}
                          disabled={Boolean(busyId)}
                          className="px-4 py-2 rounded-xl text-sm font-bold border border-rose-200 text-rose-600 hover:bg-rose-50 disabled:opacity-60 cursor-pointer"
                        >
                          Cancel reservation
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
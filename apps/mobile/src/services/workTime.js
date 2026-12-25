// Time on duty: counted from login to logout, minus breaks the agent declares.
// Every change is an event (start, pause, resume, stop) so the office sees exact hours.
import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../supabase';
import { isOnTour, startTour, stopTour, resumeTourIfNeeded } from './liveTracking';

export const BREAK_REASONS = [
  { key: 'lunch', label: 'Déjeuner', icon: 'restaurant-outline' },
  { key: 'break', label: 'Pause', icon: 'cafe-outline' },
  { key: 'meeting', label: 'Réunion', icon: 'people-outline' },
  { key: 'other', label: 'Autre', icon: 'ellipsis-horizontal' },
];
export const reasonLabel = (k) => BREAK_REASONS.find((r) => r.key === k)?.label || 'Pause';

const RESUME_TOUR = '@nova_resume_tour_after_break';
const listeners = new Set();
const notify = () => listeners.forEach((f) => f());

async function lastEvent(collectorId) {
  const { data } = await supabase.from('work_events').select('kind, reason, at')
    .eq('collector_id', collectorId).order('at', { ascending: false }).limit(1).maybeSingle();
  return data || null;
}

async function add(collectorId, kind, reason = null, at = new Date()) {
  const { error } = await supabase.from('work_events').insert([{ collector_id: collectorId, kind, reason, at: at.toISOString() }]);
  if (error) throw error;
  const status = kind === 'pause' ? 'break' : kind === 'stop' ? 'off' : 'working';
  await supabase.from('collectors').update({ work_status: status, work_status_since: at.toISOString() }).eq('id', collectorId);
  notify();
}

/** Called at login and when the app opens with a saved session. */
export async function ensureStarted(collectorId) {
  if (!collectorId) return;
  await resumeTourIfNeeded(collectorId);
  const last = await lastEvent(collectorId);
  const startOfDay = new Date(); startOfDay.setHours(0, 0, 0, 0);
  if (last && last.kind !== 'stop') {
    if (new Date(last.at) >= startOfDay) return; // already on duty today
    // Left open since an earlier day (no logout): close it where it last showed activity.
    const { data: c } = await supabase.from('collectors').select('last_location_timestamp').eq('id', collectorId).maybeSingle();
    const lastSeen = c?.last_location_timestamp ? new Date(c.last_location_timestamp) : null;
    let end = new Date(Math.max(new Date(last.at).getTime(), lastSeen && lastSeen < startOfDay ? lastSeen.getTime() : 0));
    const floor = new Date(Date.now() - 23 * 3600000);
    if (end < floor) end = floor;
    await add(collectorId, 'stop', 'auto', end);
  }
  await add(collectorId, 'start');
  // Starting the day shares the position with the office, as the tour button would.
  if (!(await isOnTour())) await startTour(collectorId).catch(() => {});
}

export async function pauseWork(collectorId, reason) {
  const tour = await isOnTour();
  await AsyncStorage.setItem(RESUME_TOUR, tour ? '1' : '0');
  if (tour) await stopTour(collectorId); // position is not shared during a break
  await add(collectorId, 'pause', reason);
}

export async function resumeWork(collectorId) {
  await add(collectorId, 'resume');
  if ((await AsyncStorage.getItem(RESUME_TOUR)) === '1') {
    await AsyncStorage.removeItem(RESUME_TOUR);
    await startTour(collectorId).catch(() => {});
  }
}

export async function stopWork(collectorId) {
  if (!collectorId) return;
  const last = await lastEvent(collectorId).catch(() => null);
  if (last && last.kind !== 'stop') await add(collectorId, 'stop');
}

/** Today's totals from the event list: worked and break milliseconds, current status. */
export function summarize(events, now = Date.now()) {
  let worked = 0, onBreak = 0, status = 'off', since = null, reason = null;
  const start = new Date(); start.setHours(0, 0, 0, 0);
  for (const e of events) {
    const t = Math.max(new Date(e.at).getTime(), start.getTime());
    if (status === 'working') worked += t - since;
    if (status === 'break') onBreak += t - since;
    status = e.kind === 'pause' ? 'break' : e.kind === 'stop' ? 'off' : 'working';
    since = t;
    reason = e.kind === 'pause' ? e.reason : null;
  }
  if (status === 'working') worked += now - since;
  if (status === 'break') onBreak += now - since;
  return { worked, onBreak, status, since, reason };
}

export function useWorkClock(collectorId) {
  const [events, setEvents] = useState([]);
  const [now, setNow] = useState(Date.now());
  const load = useCallback(async () => {
    if (!collectorId) return;
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const [{ data: today }, prev] = await Promise.all([
      supabase.from('work_events').select('kind, reason, at').eq('collector_id', collectorId).gte('at', start.toISOString()).order('at'),
      // The state carried into today (a session opened before midnight).
      supabase.from('work_events').select('kind, reason, at').eq('collector_id', collectorId).lt('at', start.toISOString()).order('at', { ascending: false }).limit(1).maybeSingle(),
    ]);
    const carry = prev.data && prev.data.kind !== 'stop' ? [{ ...prev.data, at: start.toISOString() }] : [];
    setEvents([...carry, ...(today || [])]);
  }, [collectorId]);
  useEffect(() => {
    load();
    listeners.add(load);
    const t = setInterval(() => setNow(Date.now()), 15000);
    return () => { listeners.delete(load); clearInterval(t); };
  }, [load]);
  return { ...summarize(events, now), reload: load };
}

export function formatDuration(ms) {
  const m = Math.max(0, Math.floor(ms / 60000));
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;
}

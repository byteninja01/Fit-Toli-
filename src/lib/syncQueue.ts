import { getSyncQueue, setSyncQueue } from './storage';
import { ensureAnonymousSession, supabase } from './supabase';
import type { SyncAction, SyncEntity, SyncQueueItem } from './types';

const MAX_ATTEMPTS = 8;
const BASE_BACKOFF_MS = 2_000;
const MAX_BACKOFF_MS = 5 * 60_000;

export function createClientMutationId(prefix: string): string {
  const suffix =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}:${suffix}`;
}

/**
 * Enqueue a mutation with an idempotent clientMutationId (NFR-006, NFR-015).
 * Calling this again with the same clientMutationId will NOT duplicate the entry.
 */
export function enqueueSyncMutation(params: {
  clientMutationId: string;
  entity: SyncEntity;
  action: SyncAction;
  payload: Record<string, unknown>;
}): SyncQueueItem {
  const queue = getSyncQueue();
  const existing = queue.find(
    (item) => item.clientMutationId === params.clientMutationId,
  );
  if (existing) {
    return existing;
  }

  const now = new Date().toISOString();
  const item: SyncQueueItem = {
    clientMutationId: params.clientMutationId,
    entity: params.entity,
    action: params.action,
    payload: params.payload,
    attempts: 0,
    createdAt: now,
    nextRetryAt: now,
  };

  setSyncQueue([...queue, item]);
  return item;
}

function computeNextRetryIso(attempts: number): string {
  const delay = Math.min(BASE_BACKOFF_MS * 2 ** attempts, MAX_BACKOFF_MS);
  return new Date(Date.now() + delay).toISOString();
}

async function dispatchItem(item: SyncQueueItem, userId: string): Promise<void> {
  if (!supabase) {
    throw new Error('SUPABASE_UNCONFIGURED');
  }

  if (item.entity === 'profile' && item.action === 'upsert') {
    const { error } = await supabase.from('profiles').upsert(
      {
        id: userId,
        nickname: item.payload.nickname,
        avatar_colour: item.payload.avatar_colour,
        adult_confirmed: item.payload.adult_confirmed,
        safety_notice_seen_at: item.payload.safety_notice_seen_at,
      },
      { onConflict: 'id' },
    );
    if (error) throw error;
    return;
  }

  if (item.entity === 'trail_event' && item.action === 'rpc') {
    const { error } = await supabase.rpc('record_planned_set_trail_event', {
      p_set_log_id: item.payload.set_log_id,
    });
    if (error) throw error;
    return;
  }

  if (item.entity === 'set_log' && item.action === 'upsert') {
    const { error } = await supabase.from('set_logs').upsert(
      {
        ...item.payload,
        user_id: userId,
        client_mutation_id: item.clientMutationId,
      },
      { onConflict: 'user_id,client_mutation_id' },
    );
    if (error) throw error;
    return;
  }

  if (item.entity === 'session' && item.action === 'upsert') {
    const { error } = await supabase.from('sessions').upsert(
      {
        ...item.payload,
        user_id: userId,
        client_request_id: item.clientMutationId,
      },
      { onConflict: 'user_id,client_request_id' },
    );
    if (error) throw error;
  }
}

export interface FlushResult {
  synced: number;
  pending: number;
  offline: boolean;
}

/**
 * Flush due items in the sync queue idempotently.
 * Safe to call repeatedly on reconnect, tab focus, or after writes.
 */
export async function flushSyncQueue(): Promise<FlushResult> {
  const queue = getSyncQueue();
  if (queue.length === 0) {
    return { synced: 0, pending: 0, offline: false };
  }

  if (!supabase || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    return { synced: 0, pending: queue.length, offline: true };
  }

  const userId = await ensureAnonymousSession();
  if (!userId) {
    return { synced: 0, pending: queue.length, offline: true };
  }

  const nowMs = Date.now();
  const remaining: SyncQueueItem[] = [];
  let synced = 0;

  for (const item of queue) {
    if (new Date(item.nextRetryAt).getTime() > nowMs) {
      remaining.push(item);
      continue;
    }

    try {
      await dispatchItem(item, userId);
      synced += 1;
    } catch (err) {
      const nextAttempts = item.attempts + 1;
      if (nextAttempts < MAX_ATTEMPTS) {
        remaining.push({
          ...item,
          attempts: nextAttempts,
          nextRetryAt: computeNextRetryIso(nextAttempts),
          lastError: err instanceof Error ? err.message : 'Sync failed',
        });
      }
    }
  }

  setSyncQueue(remaining);
  return { synced, pending: remaining.length, offline: false };
}

export function getPendingSyncCount(): number {
  return getSyncQueue().length;
}

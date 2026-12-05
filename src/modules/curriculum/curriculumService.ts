import { collection, deleteDoc, doc, getDocs, limit, query } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../services/firebase';
import type { LessonPlan } from '../../types/gradflow';
import {
  deleteLessonPlanOffline,
  getOfflineLessonPlans,
  saveLessonPlansOffline,
} from '../../offline/db';
import { enqueueSyncItem, listPendingSyncItems } from '../../offline/offlineQueue';
import { flushPendingSyncQueue, saveLessonPlanOfflineFirst } from '../../offline/syncService';

export async function loadLessonPlansOfflineFirst(
  schoolId: string,
  isOnline: boolean
): Promise<{ plans: LessonPlan[]; pendingCount: number; source: 'cloud' | 'offline-cache' }> {
  const pendingItems = await listPendingSyncItems(schoolId);
  const pendingIds = new Set(pendingItems.map((i) => i.entityId));

  if (isOnline) {
    const path = `schools/${schoolId}/lessonPlans`;
    try {
      const q = query(collection(db, 'schools', schoolId, 'lessonPlans'), limit(100));
      const snap = await getDocs(q);
      const remotePlans = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<LessonPlan, 'id'>),
        syncState: pendingIds.has(d.id) ? ('pending' as const) : ('synced' as const),
      }));

      // Preserve any local-only queued items not yet pushed
      const localCached = await getOfflineLessonPlans(schoolId);
      const remoteIds = new Set(remotePlans.map((p) => p.id));
      const unsyncedLocals = localCached.filter((p) => !remoteIds.has(p.id) && pendingIds.has(p.id));

      const merged = [...unsyncedLocals, ...remotePlans];
      await saveLessonPlansOffline(merged);
      return { plans: merged, pendingCount: pendingItems.length, source: 'cloud' };
    } catch {
      // Fallback gracefully to IndexedDB if network drops mid-request
      const offline = await getOfflineLessonPlans(schoolId);
      return { plans: offline, pendingCount: pendingItems.length, source: 'offline-cache' };
    }
  }

  const offline = await getOfflineLessonPlans(schoolId);
  return { plans: offline, pendingCount: pendingItems.length, source: 'offline-cache' };
}

export async function saveLessonPlan(plan: LessonPlan, isOnline: boolean) {
  return saveLessonPlanOfflineFirst(plan, isOnline);
}

export async function deleteLessonPlan(schoolId: string, plan: LessonPlan, isOnline: boolean): Promise<void> {
  await deleteLessonPlanOffline(plan.id);
  if (!isOnline) {
    await enqueueSyncItem({
      id: `lp_${plan.id}`,
      schoolId,
      entityType: 'lessonPlan',
      entityId: plan.id,
      action: 'delete',
      payload: plan,
      retries: 0,
      queuedAt: Date.now(),
    });
    return;
  }

  const path = `schools/${schoolId}/lessonPlans/${plan.id}`;
  try {
    await deleteDoc(doc(db, 'schools', schoolId, 'lessonPlans', plan.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function syncOfflineLessonPlans(schoolId: string) {
  return flushPendingSyncQueue(schoolId);
}

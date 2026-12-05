import { deleteDoc, doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import type { LessonPlan } from '../types/gradflow';
import { FIELD_LIMITS } from '../utils/constants';
import { truncateText } from '../utils/validators';
import { saveSingleLessonPlanOffline } from './db';
import { enqueueSyncItem, listPendingSyncItems, markSyncItemRetry, removeSyncItem } from './offlineQueue';

export async function saveLessonPlanOfflineFirst(
  plan: LessonPlan,
  isOnline: boolean
): Promise<{ savedPlan: LessonPlan; syncedImmediately: boolean }> {
  const localPlan: LessonPlan = {
    ...plan,
    syncState: isOnline ? 'pending' : 'local-only',
  };
  await saveSingleLessonPlanOffline(localPlan);

  if (!isOnline) {
    await enqueueSyncItem({
      id: `lp_${plan.id}`,
      schoolId: plan.schoolId,
      entityType: 'lessonPlan',
      entityId: plan.id,
      action: 'upsert',
      payload: localPlan,
      retries: 0,
      queuedAt: Date.now(),
    });
    return { savedPlan: localPlan, syncedImmediately: false };
  }

  try {
    const synced = await pushLessonPlanToFirestore(localPlan);
    await saveSingleLessonPlanOffline(synced);
    await removeSyncItem(`lp_${plan.id}`);
    return { savedPlan: synced, syncedImmediately: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Network sync error';
    await enqueueSyncItem({
      id: `lp_${plan.id}`,
      schoolId: plan.schoolId,
      entityType: 'lessonPlan',
      entityId: plan.id,
      action: 'upsert',
      payload: localPlan,
      retries: 0,
      queuedAt: Date.now(),
      lastError: msg,
    });
    return { savedPlan: { ...localPlan, syncState: 'pending' }, syncedImmediately: false };
  }
}

async function pushLessonPlanToFirestore(plan: LessonPlan): Promise<LessonPlan> {
  const ref = doc(db, 'schools', plan.schoolId, 'lessonPlans', plan.id);
  const existing = await getDoc(ref);

  if (existing.exists()) {
    const remote = existing.data() as LessonPlan;
    // Predictable conflict detection: if remote syncVersion > local syncVersion, preserve conflict state
    if ((remote.syncVersion || 1) > plan.syncVersion) {
      return { ...plan, syncState: 'conflict' };
    }
    const nextVersion = Math.max(remote.syncVersion || 1, plan.syncVersion) + 1;
    await updateDoc(ref, {
      subjectName: truncateText(plan.subjectName, 100),
      level: truncateText(plan.level, 32),
      topic: truncateText(plan.topic, FIELD_LIMITS.TOPIC_MAX),
      objectives: truncateText(plan.objectives, FIELD_LIMITS.OBJECTIVES_MAX),
      activities: truncateText(plan.activities, FIELD_LIMITS.ACTIVITIES_MAX),
      materials: truncateText(plan.materials || '', FIELD_LIMITS.MATERIALS_MAX),
      durationMinutes: Math.min(300, Math.max(5, Math.round(plan.durationMinutes))),
      schemeWeek: Math.min(52, Math.max(1, Math.round(plan.schemeWeek))),
      status: plan.status,
      syncVersion: nextVersion,
      updatedAt: serverTimestamp(),
    });
    return { ...plan, syncVersion: nextVersion, syncState: 'synced' };
  }

  await setDoc(ref, {
    schoolId: plan.schoolId,
    authorUid: plan.authorUid,
    authorName: truncateText(plan.authorName, FIELD_LIMITS.NAME_MAX),
    subjectName: truncateText(plan.subjectName, 100),
    level: truncateText(plan.level, 32),
    topic: truncateText(plan.topic, FIELD_LIMITS.TOPIC_MAX),
    objectives: truncateText(plan.objectives, FIELD_LIMITS.OBJECTIVES_MAX),
    activities: truncateText(plan.activities, FIELD_LIMITS.ACTIVITIES_MAX),
    materials: truncateText(plan.materials || '', FIELD_LIMITS.MATERIALS_MAX),
    durationMinutes: Math.min(300, Math.max(5, Math.round(plan.durationMinutes))),
    schemeWeek: Math.min(52, Math.max(1, Math.round(plan.schemeWeek))),
    status: plan.status,
    syncVersion: plan.syncVersion || 1,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return { ...plan, syncVersion: plan.syncVersion || 1, syncState: 'synced' };
}

export async function flushPendingSyncQueue(schoolId: string): Promise<{
  syncedCount: number;
  conflictCount: number;
  failedCount: number;
}> {
  const items = await listPendingSyncItems(schoolId);
  let syncedCount = 0;
  let conflictCount = 0;
  let failedCount = 0;

  for (const item of items) {
    try {
      if (item.action === 'delete') {
        await deleteDoc(doc(db, 'schools', schoolId, 'lessonPlans', item.entityId));
        await removeSyncItem(item.id);
        syncedCount += 1;
      } else {
        const result = await pushLessonPlanToFirestore(item.payload);
        await saveSingleLessonPlanOffline(result);
        if (result.syncState === 'conflict') {
          conflictCount += 1;
        } else {
          await removeSyncItem(item.id);
          syncedCount += 1;
        }
      }
    } catch (err) {
      failedCount += 1;
      await markSyncItemRetry(item, err instanceof Error ? err.message : 'Sync retry needed');
    }
  }

  return { syncedCount, conflictCount, failedCount };
}

import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../services/firebase';
import type { DiscussionReply, DiscussionThread, StemResource } from '../../types/gradflow';
import { FIELD_LIMITS } from '../../utils/constants';
import { generateDocId, truncateText } from '../../utils/validators';
import { cacheResourceOffline, getCachedResourcesOffline, removeCachedResourceOffline } from '../../offline/db';

export async function fetchStemResources(schoolId: string, isOnline: boolean): Promise<StemResource[]> {
  if (!isOnline) {
    return getCachedResourcesOffline(schoolId);
  }

  const path = `schools/${schoolId}/resources`;
  try {
    const q = query(collection(db, 'schools', schoolId, 'resources'), limit(80));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StemResource, 'id'>) }));
  } catch {
    return getCachedResourcesOffline(schoolId);
  }
}

export async function createStemResource(
  schoolId: string,
  authorUid: string,
  authorName: string,
  input: Omit<StemResource, 'id' | 'schoolId' | 'authorUid' | 'authorName' | 'createdAt' | 'updatedAt'>
): Promise<StemResource> {
  const id = generateDocId('res');
  const path = `schools/${schoolId}/resources/${id}`;
  try {
    const payload = {
      schoolId,
      authorUid,
      authorName: truncateText(authorName, FIELD_LIMITS.NAME_MAX),
      subjectName: truncateText(input.subjectName, 100),
      level: truncateText(input.level, 32),
      topic: truncateText(input.topic, 120),
      type: input.type,
      title: truncateText(input.title, 160),
      summary: truncateText(input.summary, FIELD_LIMITS.RESOURCE_SUMMARY_MAX),
      contentBody: truncateText(input.contentBody, FIELD_LIMITS.RESOURCE_BODY_MAX),
      sizeKb: Math.min(51200, Math.max(1, Math.round(input.sizeKb))),
      published: input.published,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'schools', schoolId, 'resources', id), payload);
    return { id, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleResourceOfflineCache(resource: StemResource, cacheIt: boolean): Promise<void> {
  if (cacheIt) {
    await cacheResourceOffline(resource);
  } else {
    await removeCachedResourceOffline(resource.id);
  }
}

export async function fetchDiscussions(schoolId: string): Promise<DiscussionThread[]> {
  const path = `schools/${schoolId}/discussions`;
  try {
    const q = query(collection(db, 'schools', schoolId, 'discussions'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<DiscussionThread, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createDiscussionThread(
  schoolId: string,
  input: Omit<DiscussionThread, 'id' | 'schoolId' | 'replies' | 'createdAt' | 'updatedAt'>
): Promise<DiscussionThread> {
  const id = generateDocId('dsc');
  const path = `schools/${schoolId}/discussions/${id}`;
  try {
    const payload = {
      schoolId,
      authorUid: input.authorUid,
      authorName: truncateText(input.authorName, FIELD_LIMITS.NAME_MAX),
      authorRole: input.authorRole,
      subjectName: truncateText(input.subjectName, 100),
      title: truncateText(input.title, 160),
      body: truncateText(input.body, 2000),
      replies: [] as DiscussionReply[],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'schools', schoolId, 'discussions', id), payload);
    return { id, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function addDiscussionReply(
  schoolId: string,
  thread: DiscussionThread,
  reply: Omit<DiscussionReply, 'id' | 'createdAtIso'>
): Promise<DiscussionReply[]> {
  const path = `schools/${schoolId}/discussions/${thread.id}`;
  const nextReply: DiscussionReply = {
    id: generateDocId('rep'),
    authorUid: reply.authorUid,
    authorName: truncateText(reply.authorName, FIELD_LIMITS.NAME_MAX),
    authorRole: reply.authorRole,
    body: truncateText(reply.body, 800),
    createdAtIso: new Date().toISOString(),
  };
  const updatedReplies = [...thread.replies, nextReply].slice(0, 50);

  try {
    await updateDoc(doc(db, 'schools', schoolId, 'discussions', thread.id), {
      replies: updatedReplies,
      updatedAt: serverTimestamp(),
    });
    return updatedReplies;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import type { DemoRequest } from '../types/gradflow';
import { FIELD_LIMITS } from '../utils/constants';
import { generateDocId, truncateText } from '../utils/validators';

export async function submitDemoRequest(input: DemoRequest): Promise<void> {
  const id = generateDocId('demo');
  const path = `demoRequests/${id}`;
  try {
    await setDoc(doc(db, 'demoRequests', id), {
      schoolName: truncateText(input.schoolName, FIELD_LIMITS.SCHOOL_NAME_MAX),
      contactName: truncateText(input.contactName, FIELD_LIMITS.NAME_MAX),
      email: truncateText(input.email, 254),
      ...(input.phone ? { phone: truncateText(input.phone, 32) } : {}),
      ...(input.studentCount ? { studentCount: truncateText(input.studentCount, 32) } : {}),
      message: truncateText(input.message, FIELD_LIMITS.MESSAGE_MAX),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

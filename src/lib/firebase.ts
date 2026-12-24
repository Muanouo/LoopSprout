import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDocFromServer,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  CircularResource,
  CorporateSupportInput,
  CorporateSupportRecord,
  ProjectApplicationInput,
  ProjectCreateInput,
  ResourceClaimInput,
  ResourceCreateInput,
  SustainabilityProject,
} from '../types';
import { LIMITS, parseTagList } from '../utils/platformLogic';

const app = initializeApp(firebaseConfig);
export const db = getFirestoreWithDatabaseId();
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

import { getFirestore } from 'firebase/firestore';

function getFirestoreWithDatabaseId() {
  return getFirestore(app, firebaseConfig.firestoreDatabaseId);
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  const user = result.user;
  if (user.emailVerified && user.email) {
    try {
      const batch = writeBatch(db);
      const displayName = (user.displayName || '永續夥伴').slice(0, LIMITS.NAME_MAX);
      batch.set(
        doc(db, 'users', user.uid),
        {
          uid: user.uid,
          displayName,
          school: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: false }
      );
      batch.set(
        doc(db, 'users', user.uid, 'private', 'info'),
        {
          uid: user.uid,
          email: user.email.slice(0, LIMITS.EMAIL_MAX),
          updatedAt: serverTimestamp(),
        },
        { merge: false }
      );
      await batch.commit();
    } catch {
      // Ignore if profile already exists with immutable createdAt
    }
  }
  return user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

function formatTimestamp(ts?: Timestamp | null): string {
  if (!ts || typeof ts.toDate !== 'function') {
    const now = new Date();
    return `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}`;
  }
  const d = ts.toDate();
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
}

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 9);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export async function fetchPublicProjects(): Promise<SustainabilityProject[]> {
  const path = 'projects';
  try {
    const q = query(
      collection(db, path),
      where('visibility', '==', 'public'),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        title: String(data.title || ''),
        category: data.category,
        summary: String(data.summary || ''),
        school: String(data.school || ''),
        neededSkills: Array.isArray(data.neededSkills) ? data.neededSkills : [],
        neededResources: Array.isArray(data.neededResources) ? data.neededResources : [],
        photos: Array.isArray(data.photos) ? data.photos : [],
        authorId: String(data.authorId || ''),
        authorName: String(data.authorName || ''),
        applicantCount: Number(data.applicantCount || 0),
        status: data.status || 'recruiting',
        visibility: 'public',
        createdLabel: formatTimestamp(data.createdAt),
        source: 'firestore',
      };
    });
  } catch (error) {
    // Graceful fallback if composite index is still building or offline
    try {
      const fallbackQ = query(collection(db, path), where('visibility', '==', 'public'), limit(30));
      const snap = await getDocs(fallbackQ);
      return snap.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          title: String(data.title || ''),
          category: data.category,
          summary: String(data.summary || ''),
          school: String(data.school || ''),
          neededSkills: Array.isArray(data.neededSkills) ? data.neededSkills : [],
          neededResources: Array.isArray(data.neededResources) ? data.neededResources : [],
          photos: Array.isArray(data.photos) ? data.photos : [],
          authorId: String(data.authorId || ''),
          authorName: String(data.authorName || ''),
          applicantCount: Number(data.applicantCount || 0),
          status: data.status || 'recruiting',
          visibility: 'public',
          createdLabel: formatTimestamp(data.createdAt),
          source: 'firestore',
        };
      });
    } catch (innerError) {
      handleFirestoreError(innerError ?? error, OperationType.LIST, path);
    }
  }
}

export async function createProjectInFirestore(
  input: ProjectCreateInput,
  user: User
): Promise<SustainabilityProject> {
  const projectId = makeDocId('proj');
  const path = `projects/${projectId}`;
  const neededSkills = parseTagList(input.neededSkillsText, LIMITS.SKILLS_MAX_ITEMS);
  const neededResources = parseTagList(input.neededResourcesText, LIMITS.RESOURCES_MAX_ITEMS);
  const photos = input.photos.slice(0, LIMITS.PHOTOS_MAX_ITEMS);

  const payload = {
    title: input.title.trim().slice(0, LIMITS.TITLE_MAX),
    category: input.category,
    summary: input.summary.trim().slice(0, LIMITS.SUMMARY_MAX),
    school: input.school.trim().slice(0, LIMITS.SCHOOL_MAX),
    neededSkills,
    neededResources,
    photos,
    authorId: user.uid,
    authorName: input.authorName.trim().slice(0, LIMITS.NAME_MAX),
    applicantCount: 0,
    status: 'recruiting' as const,
    visibility: 'public' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'projects', projectId), payload);
    return {
      id: projectId,
      title: payload.title,
      category: payload.category,
      summary: payload.summary,
      school: payload.school,
      neededSkills: payload.neededSkills,
      neededResources: payload.neededResources,
      photos: payload.photos,
      authorId: payload.authorId,
      authorName: payload.authorName,
      applicantCount: 0,
      status: 'recruiting',
      visibility: 'public',
      createdLabel: formatTimestamp(null),
      source: 'firestore',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitApplicationInFirestore(
  input: ProjectApplicationInput,
  currentApplicantCount: number,
  user: User
): Promise<void> {
  const appPath = `projects/${input.projectId}/applications/${user.uid}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'projects', input.projectId, 'applications', user.uid), {
      projectId: input.projectId,
      applicantId: user.uid,
      applicantName: input.applicantName.trim().slice(0, LIMITS.NAME_MAX),
      schoolDepartment: input.schoolDepartment.trim().slice(0, 80),
      contactEmail: input.contactEmail.trim().slice(0, LIMITS.EMAIL_MAX),
      skillsOffered: input.skillsOffered.trim().slice(0, 200),
      motivation: input.motivation.trim().slice(0, 500),
      status: 'pending',
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'projects', input.projectId), {
      applicantCount: currentApplicantCount + 1,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, appPath);
  }
}

export async function fetchPublicResources(): Promise<CircularResource[]> {
  const path = 'resources';
  try {
    const q = query(collection(db, path), where('visibility', '==', 'public'), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        name: String(data.name || ''),
        listingType: data.listingType,
        condition: data.condition,
        priceNote: String(data.priceNote || ''),
        quantity: String(data.quantity || ''),
        location: String(data.location || ''),
        description: String(data.description || ''),
        authorId: String(data.authorId || ''),
        authorName: String(data.authorName || ''),
        status: data.status || 'open',
        visibility: 'public',
        createdLabel: formatTimestamp(data.createdAt),
        source: 'firestore',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createResourceInFirestore(
  input: ResourceCreateInput,
  user: User
): Promise<CircularResource> {
  const resourceId = makeDocId('res');
  const path = `resources/${resourceId}`;
  const payload = {
    name: input.name.trim().slice(0, LIMITS.TITLE_MAX),
    listingType: input.listingType,
    condition: input.condition,
    priceNote:
      input.condition === '免費'
        ? '免費結緣'
        : input.priceNote.trim().slice(0, LIMITS.PRICE_NOTE_MAX),
    quantity: input.quantity.trim().slice(0, LIMITS.QUANTITY_MAX),
    location: input.location.trim().slice(0, 60),
    description: input.description.trim().slice(0, LIMITS.RESOURCE_DESC_MAX),
    authorId: user.uid,
    authorName: input.authorName.trim().slice(0, LIMITS.NAME_MAX),
    status: 'open' as const,
    visibility: 'public' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'resources', resourceId), payload);
    return {
      id: resourceId,
      name: payload.name,
      listingType: payload.listingType,
      condition: payload.condition,
      priceNote: payload.priceNote,
      quantity: payload.quantity,
      location: payload.location,
      description: payload.description,
      authorId: payload.authorId,
      authorName: payload.authorName,
      status: 'open',
      visibility: 'public',
      createdLabel: formatTimestamp(null),
      source: 'firestore',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitResourceClaimInFirestore(
  input: ResourceClaimInput,
  user: User
): Promise<void> {
  const claimId = makeDocId('claim');
  const path = `resources/${input.resourceId}/claims/${claimId}`;
  try {
    await setDoc(doc(db, 'resources', input.resourceId, 'claims', claimId), {
      resourceId: input.resourceId,
      claimerId: user.uid,
      claimerName: input.claimerName.trim().slice(0, LIMITS.NAME_MAX),
      contactEmail: input.contactEmail.trim().slice(0, LIMITS.EMAIL_MAX),
      message: input.message.trim().slice(0, 400),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchUserCorporateSupports(user: User): Promise<CorporateSupportRecord[]> {
  const path = 'corporate_supports';
  try {
    const q = query(
      collection(db, path),
      where('sponsorUid', '==', user.uid),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        organizationName: String(data.organizationName || ''),
        supportType: data.supportType,
        targetProjectTitle: String(data.targetProjectTitle || ''),
        budgetOrScope: String(data.budgetOrScope || ''),
        message: String(data.message || ''),
        status: data.status || 'submitted',
        createdLabel: formatTimestamp(data.createdAt),
        source: 'firestore',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCorporateSupportInFirestore(
  input: CorporateSupportInput,
  user: User
): Promise<CorporateSupportRecord> {
  const supportId = makeDocId('corp');
  const path = `corporate_supports/${supportId}`;
  const payload = {
    sponsorUid: user.uid,
    organizationName: input.organizationName.trim().slice(0, 80),
    contactName: input.contactName.trim().slice(0, LIMITS.NAME_MAX),
    contactEmail: input.contactEmail.trim().slice(0, LIMITS.EMAIL_MAX),
    supportType: input.supportType,
    targetProjectTitle: input.targetProjectTitle.trim().slice(0, 100),
    budgetOrScope: input.budgetOrScope.trim().slice(0, 100),
    message: input.message.trim().slice(0, LIMITS.MESSAGE_MAX),
    status: 'submitted' as const,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'corporate_supports', supportId), payload);
    return {
      id: supportId,
      organizationName: payload.organizationName,
      supportType: payload.supportType,
      targetProjectTitle: payload.targetProjectTitle,
      budgetOrScope: payload.budgetOrScope,
      message: payload.message,
      status: 'submitted',
      createdLabel: formatTimestamp(null),
      source: 'firestore',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

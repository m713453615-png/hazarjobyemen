import { initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User } from 'firebase/auth';
import { initializeFirestore, doc, setDoc, getDoc, getDocFromServer } from 'firebase/firestore';
import { CandidateProfile, CompanyInfo } from '../types';
// Import config using relative path from src/lib
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
}, (firebaseConfig as any).firestoreDatabaseId);

// Firestore connection setup completes in the background. Offline caching is automatically supported.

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

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Save Candidate Profile to Firestore automatically
export const saveCandidateProfile = async (userId: string, profile: CandidateProfile): Promise<void> => {
  const path = `candidates/${userId}`;
  try {
    // Keep it clean and compliant with schema
    const dataToSave = {
      name: profile.name || '',
      title: profile.title || '',
      city: profile.city || '',
      phone: profile.phone || '',
      email: profile.email || '',
      bio: profile.bio || '',
      skills: profile.skills || [],
      experience: profile.experience || '',
      certificates: profile.certificates || [],
    };
    await setDoc(doc(db, 'candidates', userId), dataToSave);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

// Load Candidate Profile from Firestore
export const loadCandidateProfile = async (userId: string): Promise<CandidateProfile | null> => {
  const path = `candidates/${userId}`;
  try {
    const docSnap = await getDoc(doc(db, 'candidates', userId));
    if (docSnap.exists()) {
      return docSnap.data() as CandidateProfile;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return null;
  }
};

// Save Company Profile to Firestore automatically
export const saveCompanyProfile = async (userId: string, company: CompanyInfo): Promise<void> => {
  const path = `companies/${userId}`;
  try {
    const dataToSave = {
      name: company.name || '',
      sector: company.sector || '',
      commercialRegister: company.commercialRegister || '',
      city: company.city || '',
      description: company.description || '',
      verificationStatus: company.verificationStatus || 'UNVERIFIED',
      ...(company.verificationFeedback ? { verificationFeedback: company.verificationFeedback } : {})
    };
    await setDoc(doc(db, 'companies', userId), dataToSave);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

// Load Company Profile from Firestore
export const loadCompanyProfile = async (userId: string): Promise<CompanyInfo | null> => {
  const path = `companies/${userId}`;
  try {
    const docSnap = await getDoc(doc(db, 'companies', userId));
    if (docSnap.exists()) {
      return docSnap.data() as CompanyInfo;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return null;
  }
};

const provider = new GoogleAuthProvider();
// Use standard Google provider only for standard authentication and secure profile synchronization to Cloud Firestore

// Flag for active sign-in flow
let isSigningIn = false;
// Cache the access token in memory - never store in localStorage or sessionStorage for security!
let cachedAccessToken: string | null = null;

// Initialize auth state listener
export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        // Token is lost on reload, we need to sign-in again to get it
        cachedAccessToken = null;
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

// Start Google sign-in popup
export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to obtain Google OAuth access token from login');
    }

    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error('Google login error during Drive setup:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = (): string | null => {
  return cachedAccessToken;
};

export const logout = async () => {
  await auth.signOut();
  cachedAccessToken = null;
};

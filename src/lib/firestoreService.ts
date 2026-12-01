import { 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  collection, 
  deleteDoc, 
  onSnapshot, 
  query, 
  orderBy,
  Unsubscribe 
} from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from './firebase';
import { SavedItem, ItemPreset } from '../types';

export interface UserProfileData {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomPresetData extends ItemPreset {
  id: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomCategoryData {
  id: string;
  name: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface SavedCalculationData extends SavedItem {
  userId: string;
  createdAt: string;
  updatedAt: string;
}

// 1. User Profile Sync
export async function syncUserProfile(user: { uid: string; email: string | null; displayName: string | null; photoURL: string | null }) {
  if (!user.uid) return;
  const userRef = doc(db, 'users', user.uid);
  const path = `users/${user.uid}`;
  try {
    const docSnap = await getDoc(userRef);
    const now = new Date().toISOString();
    if (!docSnap.exists()) {
      const profile: UserProfileData = {
        uid: user.uid,
        email: user.email || '',
        displayName: user.displayName || '',
        photoURL: user.photoURL || '',
        createdAt: now,
        updatedAt: now,
      };
      await setDoc(userRef, profile);
    } else {
      await setDoc(userRef, {
        displayName: user.displayName || '',
        photoURL: user.photoURL || '',
        updatedAt: now,
      }, { merge: true });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// 2. Saved Calculations (Receipt Ledger) Realtime Listener & Mutations
export function subscribeSavedCalculations(
  userId: string,
  onData: (items: SavedItem[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = `users/${userId}/savedCalculations`;
  const q = query(collection(db, 'users', userId, 'savedCalculations'), orderBy('createdAt', 'desc'));
  
  return onSnapshot(q, (snapshot) => {
    const items: SavedItem[] = snapshot.docs.map(docSnap => {
      const data = docSnap.data() as SavedCalculationData;
      return {
        id: data.id || docSnap.id,
        name: data.name,
        pricePerKg: data.pricePerKg,
        weightGrams: data.weightGrams,
        totalPrice: data.totalPrice,
        timestamp: data.timestamp,
      };
    });
    onData(items);
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, path);
    if (onError) onError(error);
  });
}

export async function saveCalculationToFirestore(userId: string, item: SavedItem) {
  const path = `users/${userId}/savedCalculations/${item.id}`;
  const now = new Date().toISOString();
  const docRef = doc(db, 'users', userId, 'savedCalculations', item.id);
  const payload: SavedCalculationData = {
    ...item,
    userId,
    createdAt: now,
    updatedAt: now,
  };
  try {
    await setDoc(docRef, payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteCalculationFromFirestore(userId: string, itemId: string) {
  const path = `users/${userId}/savedCalculations/${itemId}`;
  const docRef = doc(db, 'users', userId, 'savedCalculations', itemId);
  try {
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function clearAllCalculationsFromFirestore(userId: string, itemIds: string[]) {
  for (const itemId of itemIds) {
    await deleteDoc(doc(db, 'users', userId, 'savedCalculations', itemId));
  }
}

// 3. Custom Presets Realtime Listener & Mutations
export function subscribeCustomPresets(
  userId: string,
  onData: (presets: CustomPresetData[]) => void
): Unsubscribe {
  const path = `users/${userId}/customPresets`;
  const q = query(collection(db, 'users', userId, 'customPresets'));

  return onSnapshot(q, (snapshot) => {
    const presets: CustomPresetData[] = snapshot.docs.map(docSnap => docSnap.data() as CustomPresetData);
    onData(presets);
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, path);
  });
}

export async function addCustomPresetToFirestore(userId: string, preset: ItemPreset) {
  const cleanId = (preset.name + '_' + Date.now()).replace(/[^a-zA-Z0-9_\-]/g, '_').substring(0, 100);
  const path = `users/${userId}/customPresets/${cleanId}`;
  const now = new Date().toISOString();
  const docRef = doc(db, 'users', userId, 'customPresets', cleanId);
  
  const payload: CustomPresetData = {
    ...preset,
    id: cleanId,
    userId,
    createdAt: now,
    updatedAt: now,
  };
  try {
    await setDoc(docRef, payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteCustomPresetFromFirestore(userId: string, presetId: string) {
  const cleanId = presetId.replace(/[^a-zA-Z0-9_\-]/g, '_').substring(0, 128);
  const path = `users/${userId}/customPresets/${cleanId}`;
  const docRef = doc(db, 'users', userId, 'customPresets', cleanId);
  try {
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// 4. Custom Categories Realtime Listener & Mutations
export function subscribeCustomCategories(
  userId: string,
  onData: (categories: CustomCategoryData[]) => void
): Unsubscribe {
  const path = `users/${userId}/customCategories`;
  const q = query(collection(db, 'users', userId, 'customCategories'));

  return onSnapshot(q, (snapshot) => {
    const categories: CustomCategoryData[] = snapshot.docs.map(docSnap => docSnap.data() as CustomCategoryData);
    onData(categories);
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, path);
  });
}

export async function addCustomCategoryToFirestore(userId: string, name: string) {
  const cleanId = (name + '_' + Date.now()).replace(/[^a-zA-Z0-9_\-]/g, '_').substring(0, 100);
  const path = `users/${userId}/customCategories/${cleanId}`;
  const now = new Date().toISOString();
  const docRef = doc(db, 'users', userId, 'customCategories', cleanId);

  const payload: CustomCategoryData = {
    id: cleanId,
    name: name.substring(0, 50),
    userId,
    createdAt: now,
    updatedAt: now,
  };
  try {
    await setDoc(docRef, payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteCustomCategoryFromFirestore(userId: string, categoryId: string) {
  const cleanId = categoryId.replace(/[^a-zA-Z0-9_\-]/g, '_').substring(0, 128);
  const path = `users/${userId}/customCategories/${cleanId}`;
  const docRef = doc(db, 'users', userId, 'customCategories', cleanId);
  try {
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

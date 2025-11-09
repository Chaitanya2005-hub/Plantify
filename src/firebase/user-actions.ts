'use client';

import { doc, serverTimestamp } from 'firebase/firestore';
import type { User } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';

/**
 * Saves or updates user data in Firestore in a non-blocking manner.
 * @param firestore - The Firestore instance.
 * @param user - The Firebase Auth user object.
 */
export function saveUserToFirestore(firestore: Firestore, user: User) {
  if (!firestore) {
    console.error('Firestore instance is not available.');
    return;
  }

  const userRef = doc(firestore, 'users', user.uid);
  const [firstName, ...lastNameParts] = user.displayName?.split(' ') || ['', ''];
  const lastName = lastNameParts.join(' ');

  const userData = {
    id: user.uid,
    email: user.email,
    firstName: firstName,
    lastName: lastName,
    lastLogin: serverTimestamp(),
  };

  // Check if this is a new user by comparing creation and last sign-in times
  const isNewUser = user.metadata.creationTime === user.metadata.lastSignInTime;

  // Use the non-blocking function to save the data
  setDocumentNonBlocking(userRef, {
    ...userData,
    ...(isNewUser && { createdAt: serverTimestamp() }),
  }, { merge: true });
}

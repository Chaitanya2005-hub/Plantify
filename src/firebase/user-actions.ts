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
  if (!firestore || !user) {
    return;
  }

  const userRef = doc(firestore, 'users', user.uid);

  // Handle anonymous users who may not have a display name or email
  const isAnonymous = user.isAnonymous;
  const [firstName, ...lastNameParts] = user.displayName?.split(' ') || [
    isAnonymous ? 'Guest' : '',
    isAnonymous ? 'User' : '',
  ];
  const lastName = lastNameParts.join(' ');

  const userData = {
    id: user.uid,
    email: user.email, // This will be null for anonymous users
    firstName: firstName,
    lastName: lastName,
    lastLogin: serverTimestamp(),
  };

  // Check if this is a new user by comparing creation and last sign-in times
  const isNewUser = user.metadata.creationTime === user.metadata.lastSignInTime;

  // Use the non-blocking function to save the data
  setDocumentNonBlocking(
    userRef,
    {
      ...userData,
      ...(isNewUser && { createdAt: serverTimestamp() }),
    },
    { merge: true }
  );
}

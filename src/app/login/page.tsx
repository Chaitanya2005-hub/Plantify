'use client';

import {
  GoogleAuthProvider,
  OAuthProvider,
  signInWithPopup,
  User,
} from 'firebase/auth';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth, useUser } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/icons';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useFirestore } from '@/firebase/provider';

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();

  const handleSignIn = async (provider: GoogleAuthProvider | OAuthProvider) => {
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      await saveUserToFirestore(user);
      const redirectUrl = searchParams.get('redirect') || '/dashboard';
      router.push(redirectUrl);
    } catch (error) {
      console.error('Authentication Error:', error);
      // You can add a toast notification here to inform the user.
    }
  };
  
  const saveUserToFirestore = async (user: User) => {
    if (!firestore) return;
    const userRef = doc(firestore, 'users', user.uid);
    const [firstName, ...lastNameParts] = user.displayName?.split(' ') || ['', ''];
    const lastName = lastNameParts.join(' ');
    
    await setDoc(userRef, {
        id: user.uid,
        email: user.email,
        firstName: firstName,
        lastName: lastName,
        lastLogin: serverTimestamp(),
        // Only set createdAt on initial creation
        ...(user.metadata.creationTime === user.metadata.lastSignInTime && {
            createdAt: serverTimestamp(),
        }),
    }, { merge: true });
  };


  const handleGoogleSignIn = () => {
    const provider = new GoogleAuthProvider();
    handleSignIn(provider);
  };

  const handleLinkedInSignIn = () => {
    const provider = new OAuthProvider('linkedin.com');
    handleSignIn(provider);
  };

  useEffect(() => {
    if (!isUserLoading && user) {
      const redirectUrl = searchParams.get('redirect') || '/dashboard';
      router.push(redirectUrl);
    }
  }, [user, isUserLoading, router, searchParams]);

  if (isUserLoading || user) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="mx-auto flex w-full max-w-sm flex-col items-center justify-center space-y-6">
        <div className="flex items-center gap-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Logo className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-headline font-bold text-foreground">
            CropWise
          </h1>
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-semibold tracking-tight">
            Sign in to your account
          </h2>
          <p className="text-sm text-muted-foreground mt-2">
            Choose a provider below to continue.
          </p>
        </div>
        <div className="grid w-full gap-4">
          <Button
            variant="outline"
            className="w-full"
            onClick={handleGoogleSignIn}
          >
            <svg
              className="mr-2 h-4 w-4"
              aria-hidden="true"
              focusable="false"
              data-prefix="fab"
              data-icon="google"
              role="img"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 488 512"
            >
              <path
                fill="currentColor"
                d="M488 261.8C488 403.3 381.5 512 244 512 109.8 512 0 402.2 0 261.8 0 120.5 109.8 8 244 8c66.8 0 126 25.5 169.3 65.5l-69.2 67.5C313.4 112.2 280.3 96 244 96c-85.6 0-154.5 68.4-154.5 152.9s68.9 152.9 154.5 152.9c98.2 0 130.5-73.4 134.9-110.1H244v-90h236.4c4.8 25.2 7.6 51.1 7.6 78z"
              ></path>
            </svg>
            Sign in with Google
          </Button>
          <Button
            variant="outline"
            className="w-full"
            onClick={handleLinkedInSignIn}
          >
            <svg
              className="mr-2 h-4 w-4"
              aria-hidden="true"
              focusable="false"
              data-prefix="fab"
              data-icon="linkedin-in"
              role="img"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 448 512"
            >
              <path
                fill="currentColor"
                d="M100.3 448H7.4V148.9h92.9V448zM53.8 108.1C24.1 108.1 0 83.5 0 53.8 0 24.1 24.1 0 53.8 0s53.8 24.1 53.8 53.8c0 29.7-24.1 54.3-53.8 54.3zM448 448h-92.7V302.4c0-34.7-.7-79.2-48.3-79.2-48.3 0-55.7 37.7-55.7 76.7V448h-92.8V148.9h89.1v40.8h1.3c12.4-23.5 42.7-48.3 87.9-48.3 94 0 111.3 61.9 111.3 142.3V448z"
              ></path>
            </svg>
            Sign in with LinkedIn
          </Button>
        </div>
      </div>
    </div>
  );
}

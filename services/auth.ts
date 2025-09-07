

import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
  } from 'firebase/auth';
  import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
  import { auth, db } from '@/lib/firebase';
  import type { AppUser } from '@/types/user';
  
  export async function signUp(email: string, password: string, fullName: string): Promise<AppUser> {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
  
      // Create a user document in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: user.email,
        displayName: fullName,
        photoURL: '',
        address: '',
        phoneNumber: '',
        gender: 'other',
      });
  
      const newUserDoc = await getDoc(doc(db, 'users', user.uid));
      if (!newUserDoc.exists()) {
        throw new Error('Failed to create user document in Firestore.');
      }
      return newUserDoc.data() as AppUser;
  
    } catch (error: any) {
      // Provide more user-friendly error messages
      console.error("Sign up error code:", error.code);
      console.error("Sign up error message:", error.message);
  
      if (error.code === 'auth/email-already-in-use') {
        throw new Error('This email is already in use. Please try another one.');
      }
      if (error.code === 'auth/weak-password') {
        throw new Error('The password is too weak. Please use at least 6 characters.');
      }
      throw new Error(`An unexpected error occurred: ${error.message}`);
    }
  }
  
  export async function signIn(email: string, password: string): Promise<AppUser> {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));
      if (!userDoc.exists()) {
        // This case is unlikely if sign-up is correct, but good to handle.
        throw new Error('No user profile found for this account.');
      }
      return userDoc.data() as AppUser;
    } catch (error: any) {
      // The auth/invalid-credential error is the most common one.
      // We will provide a clear, user-friendly message for it.
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
        throw new Error('Invalid email or password. Please check your credentials and try again.');
      }
      // Log other, unexpected errors to the console for debugging.
      console.error("Sign in error:", error.code, error.message);
      throw new Error('An unexpected error occurred during sign-in. Please try again later.');
    }
  }
  
  export async function signOutUser() {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Error signing out: ', error);
      throw new Error('Failed to sign out.');
    }
  }
  
  export async function updateUserProfile(uid: string, data: { 
    displayName: string; 
    address?: string | null;
    phoneNumber?: string | null;
    gender?: 'male' | 'female' | 'other' | null;
    photoURL?: string | null;
  }) {
    try {
      const userDocRef = doc(db, 'users', uid);
      const updateData: any = {
        displayName: data.displayName,
        address: data.address || "",
        phoneNumber: data.phoneNumber || "",
        gender: data.gender || "other",
        photoURL: data.photoURL || "",
      };

      await updateDoc(userDocRef, updateData);
    } catch (error: any) {
      console.error("Error updating user profile:", error);
      throw new Error("Could not update your profile.");
    }
  }
  
  export function getMockUser(): AppUser | null {
    // This function is no longer the primary source of truth,
    // but can be kept for potential testing purposes.
    // The auth state is now managed by onAuthStateChanged in the context.
    return null;
  }

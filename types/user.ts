
export type AppUser = {
    uid: string;
    email: string | null;
    displayName: string | null;
    photoURL?: string | null;
    address?: string | null;
    phoneNumber?: string | null;
    gender?: 'male' | 'female' | 'other';
  };
  

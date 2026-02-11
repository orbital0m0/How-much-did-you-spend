import { useCallback } from 'react';
import { Profile } from '../types';
import { useLocalStorage } from './useLocalStorage';

const STORAGE_KEY = 'elmassuni_profile';

const defaultProfile: Profile = {
  name: '사용자',
  email: 'user@example.com',
};

export function useProfile() {
  const [profile, setProfile] = useLocalStorage<Profile>(STORAGE_KEY, defaultProfile);

  const updateProfile = useCallback((updates: Partial<Profile>) => {
    setProfile(prev => ({ ...prev, ...updates }));
  }, [setProfile]);

  return {
    profile,
    updateProfile,
  };
}

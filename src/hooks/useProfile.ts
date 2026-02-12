import { useState, useEffect, useCallback } from 'react';
import { Profile } from '../types';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

const defaultProfile: Profile = {
  name: '사용자',
  email: 'user@example.com',
};

export function useProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setProfile(defaultProfile); setLoading(false); return; }

    setLoading(true);
    supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()
      .then(({ data, error }) => {
        if (!error && data) {
          setProfile({ name: data.name, email: data.email ?? user.email ?? '' });
        } else {
          setProfile({ name: '사용자', email: user.email ?? '' });
        }
        setLoading(false);
      });
  }, [user]);

  const updateProfile = useCallback(async (updates: Partial<Profile>) => {
    if (!user) return;

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id);

    if (!error) {
      setProfile(prev => ({ ...prev, ...updates }));
    }
  }, [user]);

  return {
    profile,
    loading,
    updateProfile,
  };
}

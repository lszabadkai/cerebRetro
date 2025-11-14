import { LOCAL_STORAGE_NAMESPACE } from '@/constants/config';

const PROFILE_KEY = `${LOCAL_STORAGE_NAMESPACE}:profile`;

export interface PeerProfile {
  name: string;
  color: string;
  soundEnabled: boolean;
}

export const loadProfile = (): PeerProfile | null => {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<PeerProfile>;
    if (!parsed.name || !parsed.color) {
      return null;
    }
    return {
      name: parsed.name,
      color: parsed.color,
      soundEnabled: parsed.soundEnabled ?? true
    };
  } catch (error) {
    console.warn('Failed to load profile', error);
    return null;
  }
};

export const saveProfile = (profile: PeerProfile) => {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch (error) {
    console.warn('Failed to save profile', error);
  }
};

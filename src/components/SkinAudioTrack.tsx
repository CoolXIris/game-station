import { useEffect } from 'react';
import { isSoundEnabled, startSkinAmbience, subscribeSoundPreference } from '../systems/soundEffects';

interface SkinAudioTrackProps {
  skinId: string;
  active: boolean;
}

export function SkinAudioTrack({ skinId, active }: SkinAudioTrackProps) {
  useEffect(() => {
    let stopTrack = () => {};
    const syncTrack = (enabled: boolean) => {
      stopTrack();
      stopTrack = active && enabled ? startSkinAmbience(skinId) : () => {};
    };

    syncTrack(isSoundEnabled());
    const unsubscribe = subscribeSoundPreference(syncTrack);
    return () => {
      unsubscribe();
      stopTrack();
    };
  }, [active, skinId]);

  return null;
}

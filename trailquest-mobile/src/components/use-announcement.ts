import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

/**
 * Reads a message out when it changes, and also on appearing with `onAppear`.
 * Android does it with `accessibilityLiveRegion`; iOS has no such property.
 */
export function useAnnouncement(message: string | undefined, { onAppear = false } = {}) {
  const heard = useRef(onAppear ? undefined : message);

  useEffect(() => {
    if (message === heard.current) return;
    heard.current = message;
    if (message !== undefined && Platform.OS === 'ios') {
      AccessibilityInfo.announceForAccessibility(message);
    }
  }, [message]);
}

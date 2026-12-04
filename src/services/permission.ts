import { PermissionsAndroid, Platform } from 'react-native';
import { PERMISSIONS, RESULTS, request, check } from 'react-native-permissions';

async function ensureIosPermission(
  permission: (typeof PERMISSIONS.IOS)[keyof typeof PERMISSIONS.IOS],
): Promise<boolean> {
  try {
    const current = await check(permission);
    if (current === RESULTS.GRANTED || current === RESULTS.LIMITED) {
      return true;
    }
    if (current === RESULTS.UNAVAILABLE) {
      // Handler not linked — let the system prompt when camera/mic opens.
      return true;
    }
    if (current === RESULTS.BLOCKED) {
      return false;
    }
    const next = await request(permission);
    if (next === RESULTS.UNAVAILABLE) {
      return true;
    }
    return next === RESULTS.GRANTED || next === RESULTS.LIMITED;
  } catch (err) {
    console.warn('Permission check failed, continuing:', err);
    return true;
  }
}

export const requestCameraPermission = async () => {
  if (Platform.OS === 'ios') {
    return ensureIosPermission(PERMISSIONS.IOS.CAMERA);
  }
  if (Platform.OS === 'android') {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: 'Camera Permission',
          message: 'App needs access to your camera',
          buttonPositive: 'OK',
        },
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn(err);
      return false;
    }
  }
  return true;
};

export const requestMicrophonePermission = async () => {
  if (Platform.OS === 'ios') {
    return ensureIosPermission(PERMISSIONS.IOS.MICROPHONE);
  }
  if (Platform.OS === 'android') {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        {
          title: 'Microphone Permission',
          message:
            'App needs access to your microphone for video and audio scans',
          buttonPositive: 'OK',
        },
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn(err);
      return false;
    }
  }
  return true;
};

/**
 * Gallery picks use the Android system Photo Picker / GET_CONTENT — no
 * READ_MEDIA_IMAGES (Play policy). Always allow the picker UI to open.
 */
export const requestGalleryPermission = async () => {
  return true;
};

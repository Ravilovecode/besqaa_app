import * as ImagePicker from 'expo-image-picker';
import { Alert, Linking } from 'react-native';

// Opens the photo gallery once photo access is granted, and returns the picked
// image's local URI (null if access was refused or the user cancelled).
// Android 13+ uses the system photo picker, which needs no permission, so the
// request resolves as granted straight away; older Android versions show the
// storage permission prompt.
export async function pickImage(
  options: ImagePicker.ImagePickerOptions = {}
): Promise<string | null> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    Alert.alert(
      'Allow photo access',
      'Besqaa needs access to your photos so you can upload a profile picture or a payment screenshot.',
      permission.canAskAgain
        ? [{ text: 'OK' }]
        : [
            { text: 'Not now', style: 'cancel' },
            { text: 'Open settings', onPress: () => Linking.openSettings() },
          ]
    );
    return null;
  }

  const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], ...options });
  if (result.canceled) return null;
  return result.assets?.[0]?.uri ?? null;
}

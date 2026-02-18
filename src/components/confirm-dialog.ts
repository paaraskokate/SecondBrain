import { Alert } from 'react-native';

interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  destructive?: boolean;
  onConfirm: () => void;
}

export function showConfirmDialog({
  title,
  message,
  confirmText = 'Confirm',
  destructive = false,
  onConfirm,
}: ConfirmOptions) {
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: confirmText, style: destructive ? 'destructive' : 'default', onPress: onConfirm },
  ]);
}

import { Stack } from 'expo-router';
import DocumentsScreen from '@/src/screens/DocumentsScreen';

export default function DocumentsLayout() {
  return (
    <Stack screenOptions={{ headerShown: true }}>
      <Stack.Screen
        name="documents"
        options={{
          title: 'Documente',
        }}
      />
    </Stack>
  );
}
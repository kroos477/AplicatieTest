import { Stack } from 'expo-router';

export default function ProjectDetailsLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          title: 'Detalii Proiect',
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="documents"
        options={{
          title: 'Documente',
          headerShown: true,
        }}
      />
    </Stack>
  );
}

import { Stack } from 'expo-router';

export default function AdminLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="users" />
      <Stack.Screen name="roles" />
      <Stack.Screen name="warehouses" />
      <Stack.Screen name="audit" />
    </Stack>
  );
}

// Debug loading state
let isDebugging = false;

export const checkLoadingState = (state: any) => {
  if (!isDebugging) {
    console.group('Dashboard Loading Debug');
    console.log('Loading State:', state);
    console.log('Backend API URL:', process.env.EXPO_PUBLIC_API_URL);
    console.log('Network Status:', navigator.onLine ? 'Online' : 'Offline');
    console.groupEnd();
    isDebugging = true;
  }
};
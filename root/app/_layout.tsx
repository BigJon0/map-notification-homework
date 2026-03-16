import { useEffect } from "react";
import * as Notifications from "expo-notifications";
import { Stack, useRouter } from "expo-router";

// Show notifications as banners even when the app is in the foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function RootLayout() {
  const router = useRouter();

  useEffect(() => {
    // This listener fires when the user physically taps the notification in their tray
    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        // 1. Extract the custom data payload you sent with the notification
        const eventData = response.notification.request.content.data;

        // 2. Route the user to the map and pass the coordinates as URL parameters
        // Make sure your map screen can read these parameters and use them to center the map
        if (eventData && eventData.latitude && eventData.longitude) {
          router.push({
            pathname: "/map",
            params: {
              lat: eventData.latitude.toString(),
              lng: eventData.longitude.toString(),
              eventId: eventData.eventId?.toString(),
            },
          });
        }
      },
    );

    return () => subscription.remove();
  }, []);

  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "CofC Campus Events" }} />
      <Stack.Screen name="map" options={{ title: "Campus Map", headerShown: false }} />
    </Stack>
  )
  // ... rest of your layout code
}

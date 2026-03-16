import getDistance from "geolib/es/getPreciseDistance";
import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import * as Location from "expo-location";
import { TouchableOpacity, Alert, StyleSheet } from "react-native";
import { useRef, useEffect } from "react";
import * as Notifications from "expo-notifications";

const EVENTS = [
  {
    id: 1,
    name: "TD Arena",
    description: "Basketball Game 7pm-10pm",
    coordinate: { latitude: 32.785556, longitude: -79.934444 },
  },
  {
    id: 2,
    name: "Harbor Walk",
    description: "Guest speaker 4pm-5pm",
    coordinate: { latitude: 32.79120, longitude: -79.9266 },
  },
  {
    id: 3,
    name: "The Cistern Yard",
    description: "Club Fair 12pm-3pm",
    coordinate: { latitude: 32.7835, longitude: -79.937 },
  },
];

export default function Index() {
  const router = useRouter();

  const notifiedEvents = useRef<Set<number>>(new Set());

  useEffect(() => {
    let subscription: Location.LocationSubscription | null = null;

    const startWatching = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;

      subscription = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, distanceInterval: 10 },
        (location) => {
          // Inside your Location.watchPositionAsync callback:
          const userLat = location.coords.latitude;
          const userLng = location.coords.longitude;

          EVENTS.forEach((event) => {
            const eventLat = event.coordinate.latitude;
            const eventLng = event.coordinate.longitude;
            const hasBeenNotified = notifiedEvents.current.has(event.id);

            const distanceToEvent = getDistance(
              { latitude: userLat, longitude: userLng },
              { latitude: eventLat, longitude: eventLng },
            );

            if (distanceToEvent <= 100 && !hasBeenNotified) {
              // Fire the notification!
              notifiedEvents.current.add(event.id);
              Notifications.scheduleNotificationAsync({
                content: {
                  title: `📍 Nearby Event: ${event.name}`,
                  body: event.description,
                  data: {
                    eventId: event.id,
                    latitude: eventLat,
                    longitude: eventLng,
                  },
                },
                trigger: null,
              });
            }
          });
        }
      );
    };

    startWatching();
    return () => { subscription?.remove(); };
  }, []);

  const handleRequestPermission = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status === "granted") {
      Alert.alert("Permission Granted", "Location access has been enabled!");
    } else {
      Alert.alert("Permission Denied", "Some features may not work.");
    }
  };

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >

      {/* welcome message */}
      <Text style={styles.title}>CofC Campus Events</Text>
      <Text style={styles.subtitle}>
        Get notified about pop-up campus events near you!
      </Text>

      {/* Request Location Permission button */}
      <TouchableOpacity style={styles.button} onPress={handleRequestPermission}>
        <Text style={styles.buttonText}>📍 Request Location Permission</Text>
      </TouchableOpacity>

      {/* View Campus Map button */}
      <TouchableOpacity
        style={[styles.button, styles.mapButton]}
        onPress={() => router.push("/map")}
      >
        <Text style={styles.buttonText}>🗺️ View Campus Map</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#1a237e",
    textAlign: "center",
    marginTop: 24,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: "#555",
    textAlign: "center",
    marginBottom: 20,
  },
  button: {
    backgroundColor: "#3949ab",
    paddingVertical: 13,
    paddingHorizontal: 28,
    borderRadius: 12,
    width: "80%",
    alignItems: "center",
    marginTop: 10,
  },
  mapButton: {
    backgroundColor: "#00695c",
  },
  buttonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
});

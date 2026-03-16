import { StyleSheet, Text, View } from "react-native";
import React, { useRef, useEffect } from "react";
import { useRouter, useLocalSearchParams } from "expo-router";
import { TouchableOpacity } from "react-native";
import MapView, { Marker, Callout, PROVIDER_DEFAULT, Region } from "react-native-maps";

const COFC_REGION = {
  latitude: 32.7834,
  longitude: -79.9370,
  latitudeDelta: 0.01,
  longitudeDelta: 0.01,
};

// event locations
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

const map = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const mapRef = useRef<MapView>(null);

  // auto-zoom
  useEffect(() => {
    const lat = params.lat ? parseFloat(params.lat as string) : null;
    const lng = params.lng ? parseFloat(params.lng as string) : null;

    if (lat && lng && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: lat,
          longitude: lng,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        1000
      );
    } else {
      fitAllEvents();
    }
  }, [params]);

  // fit all pins
  const fitAllEvents = () => {
    mapRef.current?.fitToCoordinates(
      EVENTS.map((e) => e.coordinate),
      {
        edgePadding: { top: 80, right: 60, bottom: 80, left: 60 },
        animated: true,
      }
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <Text>map</Text>

      {/* back button */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.push("/")}
      >
        <Text style={styles.backButtonText}>← Home</Text>
      </TouchableOpacity>

      {/* MapView */}
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_DEFAULT}
        initialRegion={COFC_REGION}
        showsUserLocation
        showsMyLocationButton
      >

        {EVENTS.map((event) => (
          <Marker
            key={event.id}
            coordinate={event.coordinate}
            pinColor="#FF0000"
          >
            {/* Custom tooltip callout */}
            <Callout tooltip={true}>
              <View style={styles.callout}>
                <Text style={styles.calloutTitle}>{event.name}</Text>
                <Text style={styles.calloutDesc}>{event.description}</Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>

      {/* Floating Fit All Events button */}
      <TouchableOpacity style={styles.fitButton} onPress={fitAllEvents}>
        <Text style={styles.fitButtonText}>Fit All Events</Text>
      </TouchableOpacity>
    </View>
  );
};

export default map;

const styles = StyleSheet.create({
  map: {
    flex: 1,
  },
  backButton: {
    position: "absolute",
    top: 52,
    left: 16,
    zIndex: 10,
    backgroundColor: "#fff",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  backButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1a237e",
  },
  callout: {
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    maxWidth: 200,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  calloutTitle: {
    fontWeight: "700",
    fontSize: 14,
    color: "#1a237e",
    marginBottom: 3,
  },
  calloutDesc: {
    fontSize: 12,
    color: "#444",
  },
  fitButton: {
    position: "absolute",
    bottom: 36,
    alignSelf: "center",
    backgroundColor: "#3949ab",
    paddingVertical: 10,
    paddingHorizontal: 22,
    borderRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 10,
  },
  fitButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
});

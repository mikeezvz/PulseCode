import { Accelerometer } from "expo-sensors";
import { useEffect, useRef, useState } from "react";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";

type SensorData = {
  x: number;
  y: number;
  z: number;
};

const INITIAL_DATA: SensorData = { x: 0, y: 0, z: 0 };
const UPDATE_INTERVAL = 100;
const X_POINT_THRESHOLD = 0.4;
const Z_DASH_THRESHOLD = 0.4;
const Z_SLASH_THRESHOLD = 0.1;
const SIGNAL_COOLDOWN_MS = 250;

export default function Index() {
  const [sensorData, setSensorData] = useState<SensorData>(INITIAL_DATA);
  const [morseText, setMorseText] = useState("");
  const [latestSignal, setLatestSignal] = useState("Warte auf Bewegung");
  const [subscription, setSubscription] = useState<{
    remove: () => void;
  } | null>(null);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const previousSensorDataRef = useRef<SensorData>(INITIAL_DATA);
  const cooldownUntilRef = useRef(0);
  const xPointArmedRef = useRef(true);
  const zDashArmedRef = useRef(true);
  const zSlashArmedRef = useRef(true);

  useEffect(() => {
    let isMounted = true;

    const appendSignal = (signal: string, label: string) => {
      setMorseText((currentText) => `${currentText}${signal}`);
      setLatestSignal(label);
    };

    const triggerSignal = (
      now: number,
      signalType: "point" | "dash" | "slash",
    ) => {
      if (now < cooldownUntilRef.current) {
        return;
      }

      if (signalType === "point") {
        if (!xPointArmedRef.current) {
          return;
        }

        xPointArmedRef.current = false;
        appendSignal(".", "Punkt erkannt");
        cooldownUntilRef.current = now + SIGNAL_COOLDOWN_MS;
        return;
      }

      if (signalType === "dash") {
        if (!zDashArmedRef.current) {
          return;
        }

        zDashArmedRef.current = false;
        appendSignal("-", "Minus erkannt");
        cooldownUntilRef.current = now + SIGNAL_COOLDOWN_MS;
        return;
      }

      if (!zSlashArmedRef.current) {
        return;
      }

      zSlashArmedRef.current = false;
      appendSignal("/", "Trennzeichen erkannt");
      cooldownUntilRef.current = now + SIGNAL_COOLDOWN_MS;
    };

    const startSensor = async () => {
      const available = await Accelerometer.isAvailableAsync();

      if (!isMounted) {
        return;
      }

      setIsAvailable(available);

      if (!available) {
        return;
      }

      Accelerometer.setUpdateInterval(UPDATE_INTERVAL);
      subscribe();
    };

    const subscribe = () => {
      const nextSubscription = Accelerometer.addListener((data) => {
        setSensorData(data);

        const previousData = previousSensorDataRef.current;
        const now = Date.now();

        if (previousData.x < X_POINT_THRESHOLD && data.x >= X_POINT_THRESHOLD) {
          triggerSignal(now, "point");
        } else if (
          previousData.z < Z_DASH_THRESHOLD &&
          data.z >= Z_DASH_THRESHOLD
        ) {
          triggerSignal(now, "dash");
        } else if (
          previousData.z < Z_SLASH_THRESHOLD &&
          data.z >= Z_SLASH_THRESHOLD
        ) {
          triggerSignal(now, "slash");
        }

        if (data.x < X_POINT_THRESHOLD) {
          xPointArmedRef.current = true;
        }

        if (data.z < Z_DASH_THRESHOLD) {
          zDashArmedRef.current = true;
        }

        if (data.z < Z_SLASH_THRESHOLD) {
          zSlashArmedRef.current = true;
        }

        previousSensorDataRef.current = data;
      });

      setSubscription(nextSubscription);
    };

    startSensor();

    return () => {
      isMounted = false;
      setSensorData(INITIAL_DATA);
      previousSensorDataRef.current = INITIAL_DATA;
      cooldownUntilRef.current = 0;
      xPointArmedRef.current = true;
      zDashArmedRef.current = true;
      zSlashArmedRef.current = true;
      setMorseText("");
      setLatestSignal("Warte auf Bewegung");
      setSubscription((currentSubscription) => {
        currentSubscription?.remove();
        return null;
      });
    };
  }, []);

  const unsubscribe = () => {
    subscription?.remove();
    setSubscription(null);
  };

  const resubscribe = () => {
    if (subscription) {
      return;
    }

    Accelerometer.setUpdateInterval(UPDATE_INTERVAL);
    const nextSubscription = Accelerometer.addListener((data) => {
      setSensorData(data);
    });

    setSubscription(nextSubscription);
  };

  const resetValues = () => {
    setSensorData(INITIAL_DATA);
    previousSensorDataRef.current = INITIAL_DATA;
    cooldownUntilRef.current = 0;
    xPointArmedRef.current = true;
    zDashArmedRef.current = true;
    zSlashArmedRef.current = true;
    setMorseText("");
    setLatestSignal("Warte auf Bewegung");
  };

  const isLive = Boolean(subscription) && isAvailable !== false;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>PulseCode AI</Text>
          </View>
          <Text style={styles.title}>
            Lautlose Kommunikation in Morse, Text und KI-Antworten.
          </Text>
          <Text style={styles.subtitle}>
            Live-Accelerometer mit Subscription, grafischen Achsenwerten und
            Signalregeln für Punkt, Minus und Trennzeichen.
          </Text>

          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusPill,
                isLive ? styles.statusLive : styles.statusIdle,
              ]}
            >
              <Text style={styles.statusText}>
                {isLive ? "LIVE" : "PAUSIERT"}
              </Text>
            </View>
            <Text style={styles.statusHint}>
              {isAvailable === false
                ? "Accelerometer nicht verfügbar"
                : "Aktualisierung alle 100 ms"}
            </Text>
          </View>

          <Text style={styles.signalHint}>Letztes Signal: {latestSignal}</Text>
        </View>

        <View style={styles.dashboard}>
          <AxisMeter
            label="X Achse"
            value={sensorData.x}
            threshold={X_POINT_THRESHOLD}
          />
          <AxisMeter label="Y Achse" value={sensorData.y} threshold={0.4} />
          <AxisMeter
            label="Z Achse"
            value={sensorData.z}
            threshold={Z_DASH_THRESHOLD}
          />
        </View>

        <View style={styles.sensorCard}>
          <View style={styles.sensorRow}>
            <Text style={styles.sensorLabel}>X</Text>
            <Text style={styles.sensorValue}>{sensorData.x.toFixed(2)} g</Text>
          </View>
          <View style={styles.sensorRow}>
            <Text style={styles.sensorLabel}>Y</Text>
            <Text style={styles.sensorValue}>{sensorData.y.toFixed(2)} g</Text>
          </View>
          <View style={styles.sensorRow}>
            <Text style={styles.sensorLabel}>Z</Text>
            <Text style={styles.sensorValue}>{sensorData.z.toFixed(2)} g</Text>
          </View>
        </View>

        <View style={styles.buttonRow}>
          <Pressable
            onPress={subscription ? unsubscribe : resubscribe}
            style={({ pressed }) => [
              styles.actionButton,
              subscription ? styles.actionButtonStop : styles.actionButtonStart,
              pressed && styles.actionButtonPressed,
            ]}
          >
            <Text style={styles.actionButtonText}>
              {subscription ? "Sensor stoppen" : "Sensor starten"}
            </Text>
          </Pressable>

          <Pressable
            onPress={resetValues}
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.actionButtonPressed,
            ]}
          >
            <Text style={styles.secondaryButtonText}>Werte resetten</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>Morse Text</Text>
          <Text style={styles.cardBody}>
            {morseText || "Noch keine Zeichen erkannt"}
          </Text>
        </View>

        <View style={styles.cardAccent}>
          <Text style={styles.cardLabel}>Deutsch Text</Text>
          <Text style={styles.cardBody}>
            {morseText
              ? `Erkannte Signale: ${morseText}`
              : "Bewege das Gerät, um Punkt, Minus und Slash zu erfassen."}
          </Text>
        </View>

        <View style={styles.footerPanel}>
          <Text style={styles.footerTitle}>Stealth Mode</Text>
          <Text style={styles.footerText}>
            Schwarzer Bildschirm, Haptic Feedback und eine reduzierte Oberfläche
            für diskrete Nutzung.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function AxisMeter({
  label,
  value,
  threshold,
}: {
  label: string;
  value: number;
  threshold: number;
}) {
  const percentage = Math.min(Math.abs(value) / 2, 1) * 100;
  const isPositive = value >= 0;
  const thresholdPercentage = Math.min(threshold / 2, 1) * 100;

  return (
    <View style={styles.axisBlock}>
      <View style={styles.axisHeader}>
        <Text style={styles.axisLabel}>{label}</Text>
        <Text style={styles.axisValue}>{value.toFixed(2)} g</Text>
      </View>

      <View style={styles.barTrack}>
        <View style={styles.centerLine} />
        <View style={styles.thresholdMarker} />
        <View
          style={[
            styles.barFill,
            isPositive ? styles.barPositive : styles.barNegative,
            isPositive
              ? { width: `${percentage / 2}%`, left: "50%" }
              : { width: `${percentage / 2}%`, right: "50%" },
          ]}
        />
        <View
          style={[
            styles.thresholdLine,
            isPositive
              ? { left: `${50 + thresholdPercentage / 2}%` }
              : { right: `${50 + thresholdPercentage / 2}%` },
          ]}
        />
      </View>
      <Text style={styles.thresholdText}>
        Schwelle: {threshold.toFixed(1)} g
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#050816",
  },
  content: {
    flexGrow: 1,
    padding: 20,
    gap: 16,
    backgroundColor: "#050816",
  },
  hero: {
    borderRadius: 28,
    padding: 24,
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.18)",
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  badge: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "rgba(56, 189, 248, 0.14)",
    marginBottom: 16,
  },
  badgeText: {
    color: "#7dd3fc",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  title: {
    color: "#f8fafc",
    fontSize: 34,
    lineHeight: 40,
    fontWeight: "800",
    marginBottom: 12,
  },
  subtitle: {
    color: "#cbd5e1",
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 16,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  statusPill: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  statusLive: {
    backgroundColor: "rgba(34, 197, 94, 0.18)",
  },
  statusIdle: {
    backgroundColor: "rgba(148, 163, 184, 0.18)",
  },
  statusText: {
    color: "#f8fafc",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.1,
  },
  statusHint: {
    flex: 1,
    color: "#94a3b8",
    fontSize: 13,
  },
  signalHint: {
    color: "#cbd5e1",
    fontSize: 13,
    marginTop: 12,
  },
  dashboard: {
    borderRadius: 24,
    padding: 18,
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.14)",
    gap: 16,
  },
  axisBlock: {
    gap: 8,
  },
  axisHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  axisLabel: {
    color: "#e2e8f0",
    fontSize: 14,
    fontWeight: "700",
  },
  axisValue: {
    color: "#7dd3fc",
    fontSize: 13,
    fontWeight: "700",
  },
  barTrack: {
    height: 18,
    borderRadius: 999,
    overflow: "hidden",
    backgroundColor: "#1f2937",
    position: "relative",
  },
  centerLine: {
    position: "absolute",
    left: "50%",
    top: 0,
    bottom: 0,
    width: 2,
    marginLeft: -1,
    backgroundColor: "rgba(226, 232, 240, 0.45)",
    zIndex: 2,
  },
  thresholdMarker: {
    position: "absolute",
    left: "50%",
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: "rgba(148, 163, 184, 0.24)",
  },
  barFill: {
    position: "absolute",
    top: 0,
    bottom: 0,
    borderRadius: 999,
  },
  thresholdLine: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    zIndex: 3,
  },
  barPositive: {
    backgroundColor: "#22c55e",
  },
  barNegative: {
    backgroundColor: "#ef4444",
  },
  thresholdText: {
    color: "#64748b",
    fontSize: 11,
    marginTop: 4,
  },
  sensorCard: {
    borderRadius: 24,
    padding: 20,
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "rgba(125, 211, 252, 0.15)",
    gap: 12,
  },
  sensorRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sensorLabel: {
    color: "#cbd5e1",
    fontSize: 15,
    fontWeight: "700",
  },
  sensorValue: {
    color: "#f8fafc",
    fontSize: 15,
    fontWeight: "700",
  },
  buttonRow: {
    flexDirection: "row",
    gap: 12,
  },
  actionButton: {
    flex: 1,
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: "center",
  },
  actionButtonStart: {
    backgroundColor: "#2563eb",
  },
  actionButtonStop: {
    backgroundColor: "#ef4444",
  },
  actionButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "800",
  },
  secondaryButton: {
    flex: 1,
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: "center",
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.18)",
  },
  secondaryButtonText: {
    color: "#cbd5e1",
    fontSize: 14,
    fontWeight: "700",
  },
  actionButtonPressed: {
    opacity: 0.82,
  },
  card: {
    borderRadius: 24,
    padding: 20,
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.14)",
  },
  cardAccent: {
    borderRadius: 24,
    padding: 20,
    backgroundColor: "#1e293b",
    borderWidth: 1,
    borderColor: "rgba(125, 211, 252, 0.18)",
  },
  cardLabel: {
    color: "#7dd3fc",
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginBottom: 10,
  },
  cardBody: {
    color: "#e2e8f0",
    fontSize: 17,
    lineHeight: 25,
  },
  footerPanel: {
    marginTop: 4,
    borderRadius: 24,
    padding: 20,
    backgroundColor: "rgba(15, 23, 42, 0.86)",
    borderWidth: 1,
    borderColor: "rgba(248, 113, 113, 0.12)",
  },
  footerTitle: {
    color: "#fca5a5",
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 8,
  },
  footerText: {
    color: "#cbd5e1",
    fontSize: 15,
    lineHeight: 22,
  },
});

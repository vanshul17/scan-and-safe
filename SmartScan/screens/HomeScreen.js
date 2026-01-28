import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Button, Text } from 'react-native-paper';

export default function HomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text variant="headlineMedium" style={styles.title}>
        SmartScan
      </Text>

      <Button
        mode="contained"
        onPress={() => navigation.navigate("Scanner")}
        style={styles.button}
      >
        Scan Product Barcode
      </Button>

      <Button
        mode="outlined"
        onPress={() => navigation.navigate("History")}
        style={styles.button}
      >
        View Scan History
      </Button>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20
  },
  title: {
    marginBottom: 40,
    fontWeight: "bold",
  },
  button: {
    width: "80%",
    marginVertical: 10,
  }
});

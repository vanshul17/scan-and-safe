import React, { useEffect, useState } from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { Text, Card } from "react-native-paper";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function HistoryScreen() {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const data = await AsyncStorage.getItem("scanHistory");
      if (data) {
        setHistory(JSON.parse(data));
      }
    } catch (error) {
      console.log("Error loading history:", error);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text variant="headlineMedium" style={styles.title}>
        Scan History
      </Text>

      {history.length === 0 ? (
        <Text>No scan history yet.</Text>
      ) : (
        history.map((item, index) => (
          <Card key={index} style={styles.card}>
            <Card.Title title={item.name} />
            <Card.Content>
              <Text>Barcode: {item.barcode}</Text>
              <Text>Date: {item.date}</Text>
            </Card.Content>
          </Card>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  title: {
    textAlign: "center",
    marginBottom: 20,
    fontWeight: "bold",
  },
  card: {
    marginVertical: 10,
  },
});

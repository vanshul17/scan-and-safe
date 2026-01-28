// StAuth10244: I Vanshul Vanshul, 00924316 certify that this material is my original work. 
// No other person's work has been used without due acknowledgement. 
// I have not made my work available to anyone else.

import React from 'react';
import { Provider as PaperProvider } from 'react-native-paper';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import HomeScreen from './screens/HomeScreen';
import ScannerScreen from './screens/ScannerScreen';
import ResultScreen from './screens/ResultScreen';
import HistoryScreen from './screens/HistoryScreen';
import ManualEntryScreen from './screens/ManualEntryScreen';   // <-- NEW

const Stack = createStackNavigator();

export default function App() {
  return (
    <PaperProvider>
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: '#2a9d8f' },
            headerTintColor: '#fff',
            headerTitleStyle: { fontWeight: 'bold' },
          }}
        >

          <Stack.Screen 
            name="Home" 
            component={HomeScreen} 
            options={{ title: "SmartScan" }}
          />

          <Stack.Screen 
            name="Scanner" 
            component={ScannerScreen} 
            options={{ title: "Scan Barcode" }}
          />

          <Stack.Screen 
            name="Result" 
            component={ResultScreen} 
            options={{ title: "Scan Result" }}
          />

          <Stack.Screen 
            name="History" 
            component={HistoryScreen} 
            options={{ title: "Scan History" }}
          />

          <Stack.Screen 
            name="ManualEntry" 
            component={ManualEntryScreen} 
            options={{ title: "Manual Entry" }}
          />

        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
}

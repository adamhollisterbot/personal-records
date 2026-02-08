import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const Stack = createNativeStackNavigator();

const STORAGE_KEY = 'personal_records';

// ============ HOME SCREEN ============
function HomeScreen({ navigation }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadRecords = async () => {
    setLoading(true);
    const storedRecords = await AsyncStorage.getItem(STORAGE_KEY);
    if (storedRecords) {
      setRecords(JSON.parse(storedRecords));
    }
    setLoading(false);
  };

  const addRecord = () => {
    navigation.navigate('AddRecord', { onSave: loadRecords });
  };

  const renderRecord = ({ item }) => (
    <View style={styles.recordCard}>
      <Text style={styles.recordLabel}>{item.label}</Text>
      <Text style={styles.recordValue}>{item.value}</Text>
      <Text style={styles.recordDate}>{new Date(item.date).toLocaleDateString()}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}> 
        <Text style={styles.headerTitle}>🏆 Personal Records Tracker</Text>
        <TouchableOpacity onPress={addRecord} style={styles.addButton}>
          <Text style={styles.addButtonText}>+ Add Record</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={records}
        renderItem={renderRecord}
        keyExtractor={(item) => item.id}
        onRefresh={loadRecords}
        refreshing={loading}
      />
    </SafeAreaView>
  );
}

// ============ ADD RECORD SCREEN ============
function AddRecordScreen({ route, navigation }) {
  const { onSave } = route.params;
  const [label, setLabel] = useState('');
  const [value, setValue] = useState('');

  const saveRecord = async () => {
    if (!label || !value) return;
    const newRecord = {
      id: Date.now().toString(),
      label,
      value,
      date: new Date().toISOString(),
    };

    const storedRecords = await AsyncStorage.getItem(STORAGE_KEY);
    const records = storedRecords ? JSON.parse(storedRecords) : [];
    records.push(newRecord);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    onSave();
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Enter label"
        value={label}
        onChangeText={setLabel}
      />
      <TextInput
        style={styles.input}
        placeholder="Enter value"
        value={value}
        onChangeText={setValue}
      />
      <TouchableOpacity style={styles.saveButton} onPress={saveRecord}>
        <Text style={styles.saveButtonText}>Save Record</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

// ============ APP COMPONENT ============
export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
        <Stack.Screen name="AddRecord" component={AddRecordScreen} options={{ title: 'Add Record' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// ============ STYLES ============
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  header: {
    padding: 20,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    backgroundColor: '#6c5ce7',
    borderRadius: 8,
    padding: 12,
    marginTop: 15,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  recordCard: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 8,
    margin: 10,
    elevation: 2,
  },
  recordLabel: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  recordValue: {
    fontSize: 16,
    color: '#555',
  },
  recordDate: {
    fontSize: 12,
    color: '#aaa',
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    margin: 10,
  },
  saveButton: {
    backgroundColor: '#6c5ce7',
    borderRadius: 8,
    padding: 12,
    marginTop: 15,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

import React, { useState } from 'react';
import { Button, View, Text, StyleSheet, Image, Alert, ScrollView } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';

interface Weapon {
  name: string;
  power: number;
  imageUri: string;
}

interface GameProgress {
  experience: number;
  level: number;
  currentScreen: string;
  weapon: Weapon;
}

const savePath = FileSystem.documentDirectory + 'savegame.json';

const SaveGame = () => {
  const [gameProgress, setGameProgress] = useState<GameProgress>({
    experience: 10,
    level: 1,
    currentScreen: 'Main Lobby',
    weapon: {
      name: 'Wooden Stick',
      power: 5,
      imageUri: 'https://via.placeholder.com/150?text=No+Weapon'
    }
  });

  const [status, setStatus] = useState('Game Ready');

  const saveGame = async () => {
    try {
      const content = JSON.stringify(gameProgress);
      await FileSystem.writeAsStringAsync(savePath, content);
      Alert.alert('Success', 'Game progress saved locally!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save game');
    }
  };

  const loadGame = async () => {
    try {
      const info = await FileSystem.getInfoAsync(savePath);
      if (!info.exists) {
        setStatus('Save file not found');
        return;
      }
      const content = await FileSystem.readAsStringAsync(savePath);
      setGameProgress(JSON.parse(content));
      setStatus('Progress loaded from file');
    } catch (error) {
      setStatus('Error loading file');
    }
  };

  const downloadNewWeapon = async () => {
    // Пряме посилання на іконку меча
    const remoteUri = 'https://img.icons8.com/color/512/sword.png';
    const localUri = FileSystem.documentDirectory + 'hero_sword.png';

    try {
      setStatus('Downloading premium weapon...');
      const { uri, status: downloadStatus } = await FileSystem.downloadAsync(
        remoteUri,
        localUri
      );

      if (downloadStatus === 200) {
        const updated = {
          ...gameProgress,
          experience: gameProgress.experience + 100,
          weapon: {
            name: 'Diamond Sword',
            power: 150,
            imageUri: uri
          }
        };
        setGameProgress(updated);
        setStatus('Premium Sword Acquired!');
        
        
        await FileSystem.writeAsStringAsync(savePath, JSON.stringify(updated));
      }
    } catch (error) {
      Alert.alert('Download Error', 'Check your internet connection');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Dungeon Explorer</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Location: <Text style={styles.value}>{gameProgress.currentScreen}</Text></Text>
        <Text style={styles.label}>Experience: <Text style={styles.value}>{gameProgress.experience} XP</Text></Text>
        
        <View style={styles.divider} />
        
        <Text style={styles.weaponName}>{gameProgress.weapon.name}</Text>
        <Text style={styles.label}>Damage: {gameProgress.weapon.power}</Text>
        
        <Image 
          key={gameProgress.weapon.imageUri} 
          source={{ uri: gameProgress.weapon.imageUri }} 
          style={styles.image} 
        />
      </View>

      <Text style={styles.status}>{status}</Text>

      <View style={styles.buttonWrapper}>
        <Button title="Save Progress" onPress={saveGame} color="#27ae60" />
        <Button title="Load Progress" onPress={loadGame} color="#2980b9" />
        <View style={{ marginTop: 15 }}>
          <Button title="Download New Weapon" onPress={downloadNewWeapon} color="#e67e22" />
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#2c3e50',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#ecf0f1',
    marginBottom: 30,
  },
  card: {
    backgroundColor: '#34495e',
    borderRadius: 15,
    padding: 25,
    width: '100%',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  label: {
    color: '#bdc3c7',
    fontSize: 16,
    marginBottom: 5,
  },
  value: {
    color: '#fff',
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    backgroundColor: '#7f8c8d',
    width: '100%',
    marginVertical: 15,
  },
  weaponName: {
    color: '#f1c40f',
    fontSize: 22,
    fontWeight: 'bold',
  },
  image: {
    width: 150,
    height: 150,
    marginTop: 15,
    resizeMode: 'contain',
  },
  status: {
    color: '#2ecc71',
    marginVertical: 20,
    fontWeight: '500',
  },
  buttonWrapper: {
    width: '100%',
    gap: 10,
  }
});

export default SaveGame;
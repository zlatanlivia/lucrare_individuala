import { View, Text, TextInput, TouchableOpacity, Image, StyleSheet, Alert, ScrollView } from 'react-native';
import { useWishlist } from '../context/WishlistContext';
import { useNavigation } from '@react-navigation/native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Camera } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';

const itemSchema = z.object({
  name: z.string().min(1, 'Numele este obligatoriu'),
  price: z.string().min(1, 'Prețul este obligatoriu').regex(/^\d+(\.\d+)?$/, 'Prețul trebuie să fie un număr valid'),
  description: z.string().optional(),
});

export default function AddItemScreen() {
  const { addItem, lists } = useWishlist();
  const navigation = useNavigation();
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedListId, setSelectedListId] = useState(null);

  const { control, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(itemSchema),
    defaultValues: {
      name: '',
      price: '',
      description: '',
    },
  });

  const requestImagePickerPermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permisiune necesară',
        'Aveți nevoie de permisiune pentru a accesa galeria. Vă rugăm să o activați în setări.',
        [
          { text: 'Anulează', style: 'cancel' },
          { text: 'Deschide setările', onPress: () => ImagePicker.requestMediaLibraryPermissionsAsync() },
        ]
      );
      return false;
    }
    return true;
  };

  const requestCameraPermission = async () => {
    const { status } = await Camera.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permisiune necesară',
        'Aveți nevoie de permisiune pentru a accesa camera. Vă rugăm să o activați în setări.',
        [
          { text: 'Anulează', style: 'cancel' },
          { text: 'Deschide setările', onPress: () => Camera.requestCameraPermissionsAsync() },
        ]
      );
      return false;
    }
    return true;
  };

  const pickImage = async () => {
    const hasPermission = await requestImagePickerPermission();
    if (!hasPermission) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) return;

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const showImageOptions = () => {
    Alert.alert(
      'Selectează imagine',
      'Alege o opțiune',
      [
        { text: 'Anulează', style: 'cancel' },
        { text: 'Camera', onPress: takePhoto },
        { text: 'Galerie', onPress: pickImage },
      ]
    );
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const newItem = {
        name: data.name,
        price: parseFloat(data.price),
        description: data.description || '',
        image: image || '',
        purchased: false,
        listId: selectedListId,
      };

      await addItem(newItem);

      // Schedule a notification
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Articol adăugat!',
          body: `Ai adăugat "${data.name}" în lista ta de dorințe`,
        },
        trigger: { seconds: 2 },
      });

      navigation.goBack();
    } catch (error) {
      Alert.alert('Eroare', 'Nu s-a putut adăuga articolul');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.imageContainer}>
        <TouchableOpacity style={styles.imageButton} onPress={showImageOptions}>
          {image ? (
            <Image source={{ uri: image }} style={styles.image} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="camera-outline" size={48} color="#8E8E93" />
              <Text style={styles.imagePlaceholderText}>Adaugă imagine</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Nume articol</Text>
        <Controller
          control={control}
          name="name"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[styles.input, errors.name && styles.inputError]}
              placeholder="Ex: Căști Bluetooth"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
            />
          )}
        />
        {errors.name && <Text style={styles.errorText}>{errors.name.message}</Text>}

        <Text style={styles.label}>Preț (MDL)</Text>
        <Controller
          control={control}
          name="price"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[styles.input, errors.price && styles.inputError]}
              placeholder="Ex: 349"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              keyboardType="numeric"
            />
          )}
        />
        {errors.price && <Text style={styles.errorText}>{errors.price.message}</Text>}

        <Text style={styles.label}>Descriere (opțional)</Text>
        <Controller
          control={control}
          name="description"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Descriere articol"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              multiline
              numberOfLines={4}
            />
          )}
        />

        <Text style={styles.label}>Listă (opțional)</Text>
        <TouchableOpacity
          style={styles.listPicker}
          onPress={() => {
            Alert.alert(
              'Selectează listă',
              '',
              [
                { text: 'Fără listă', onPress: () => setSelectedListId(null), style: selectedListId === null ? 'default' : 'cancel' },
                ...lists.map(list => ({
                  text: list.name,
                  onPress: () => setSelectedListId(list.id),
                  style: selectedListId === list.id ? 'default' : 'cancel',
                })),
                { text: 'Anulează', style: 'cancel' },
              ]
            );
          }}
        >
          <Text style={styles.listPickerText}>
            {selectedListId 
              ? lists.find(l => l.id === selectedListId)?.name || 'Selectează listă'
              : 'Fără listă'}
          </Text>
          <Ionicons name="chevron-down" size={20} color="#8E8E93" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit(onSubmit)}
          disabled={loading}
        >
          <Text style={styles.submitButtonText}>
            {loading ? 'Se salvează...' : 'Salvează'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  content: {
    padding: 16,
  },
  imageContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  imageButton: {
    width: 200,
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#E5E5EA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholderText: {
    marginTop: 8,
    color: '#8E8E93',
    fontSize: 14,
  },
  form: {
    flex: 1,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  inputError: {
    borderColor: '#FF3B30',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  listPicker: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    marginTop: 8,
  },
  listPickerText: {
    fontSize: 16,
    color: '#000',
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 12,
    marginTop: 4,
  },
  submitButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});


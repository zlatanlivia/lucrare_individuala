import { View, Text, TextInput, Image, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { useWishlist } from '../context/WishlistContext';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState, useEffect } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Camera } from 'expo-camera';
import * as Notifications from 'expo-notifications';

const itemSchema = z.object({
  name: z.string().min(1, 'Numele este obligatoriu'),
  price: z.string().min(1, 'Prețul este obligatoriu').regex(/^\d+(\.\d+)?$/, 'Prețul trebuie să fie un număr valid'),
  description: z.string().optional(),
});

export default function ItemDetailScreen() {
  const route = useRoute();
  const { id } = route.params;
  const { items, updateItem, deleteItem, togglePurchased } = useWishlist();
  const navigation = useNavigation();
  const [image, setImage] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  const item = items.find(i => i.id.toString() === id.toString());

  const { control, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: zodResolver(itemSchema),
    defaultValues: {
      name: item?.name || '',
      price: item?.price?.toString() || '',
      description: item?.description || '',
    },
  });

  useEffect(() => {
    if (item) {
      reset({
        name: item.name,
        price: item.price.toString(),
        description: item.description || '',
      });
      setImage(item.image || null);
    }
  }, [item, reset]);

  if (!item) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Articolul nu a fost găsit</Text>
      </View>
    );
  }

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

  const handleUpdate = async (data) => {
    setLoading(true);
    try {
      await updateItem(item.id, {
        name: data.name,
        price: parseFloat(data.price),
        description: data.description || '',
        image: image || item.image,
      });
      setIsEditing(false);
      Alert.alert('Succes', 'Articolul a fost actualizat');
    } catch (error) {
      Alert.alert('Eroare', 'Nu s-a putut actualiza articolul');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Șterge articol',
      'Sigur doriți să ștergeți acest articol?',
      [
        { text: 'Anulează', style: 'cancel' },
        {
          text: 'Șterge',
          style: 'destructive',
          onPress: async () => {
            await deleteItem(item.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const handleTogglePurchased = async () => {
    await togglePurchased(item.id);
    await Notifications.scheduleNotificationAsync({
      content: {
        title: item.purchased ? 'Articol marcat ca neachiziționat' : 'Articol achiziționat!',
        body: item.purchased 
          ? `"${item.name}" a fost marcat ca neachiziționat`
          : `Felicitări! Ai achiziționat "${item.name}"`,
      },
      trigger: { seconds: 2 },
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.imageContainer}>
        <TouchableOpacity 
          style={styles.imageButton} 
          onPress={isEditing ? showImageOptions : undefined}
          disabled={!isEditing}
        >
          {image ? (
            <Image source={{ uri: image }} style={styles.image} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="image-outline" size={48} color="#8E8E93" />
            </View>
          )}
        </TouchableOpacity>
      </View>

      {isEditing ? (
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

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={() => {
                setIsEditing(false);
                reset();
                setImage(item.image || null);
              }}
            >
              <Text style={styles.cancelButtonText}>Anulează</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.saveButton, loading && styles.buttonDisabled]}
              onPress={handleSubmit(handleUpdate)}
              disabled={loading}
            >
              <Text style={styles.saveButtonText}>
                {loading ? 'Se salvează...' : 'Salvează'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.details}>
          <Text style={styles.itemName}>{item.name}</Text>
          <Text style={styles.itemPrice}>{item.price} MDL</Text>
          {item.description && (
            <Text style={styles.itemDescription}>{item.description}</Text>
          )}

          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.actionButton, item.purchased ? styles.unpurchaseButton : styles.purchaseButton]}
              onPress={handleTogglePurchased}
            >
              <Ionicons 
                name={item.purchased ? "close-circle" : "checkmark-circle"} 
                size={20} 
                color="#fff" 
              />
              <Text style={styles.actionButtonText}>
                {item.purchased ? 'Marchează ca neachiziționat' : 'Marchează ca achiziționat'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.editButton]}
              onPress={() => setIsEditing(true)}
            >
              <Ionicons name="pencil" size={20} color="#fff" />
              <Text style={styles.actionButtonText}>Editează</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.deleteButton]}
              onPress={handleDelete}
            >
              <Ionicons name="trash" size={20} color="#fff" />
              <Text style={styles.actionButtonText}>Șterge</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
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
    width: 300,
    height: 300,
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
  errorText: {
    color: '#FF3B30',
    fontSize: 12,
    marginTop: 4,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  button: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#8E8E93',
  },
  saveButton: {
    backgroundColor: '#007AFF',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  details: {
    flex: 1,
  },
  itemName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
  },
  itemPrice: {
    fontSize: 20,
    fontWeight: '600',
    color: '#007AFF',
    marginBottom: 16,
  },
  itemDescription: {
    fontSize: 16,
    color: '#8E8E93',
    marginBottom: 24,
    lineHeight: 24,
  },
  actionButtons: {
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  purchaseButton: {
    backgroundColor: '#34C759',
  },
  unpurchaseButton: {
    backgroundColor: '#FF9500',
  },
  editButton: {
    backgroundColor: '#007AFF',
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});


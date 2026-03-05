import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useState } from 'react';
import { Alert, FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

interface ShoppingItem {
  id: string;
  text: string;
  completed: boolean;
  quantity: number;
  price: number;
  category: string;
}

export default function ShoppingScreen() {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [inputText, setInputText] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<ShoppingItem | null>(null);
  const [editText, setEditText] = useState('');
  const [editQuantity, setEditQuantity] = useState('1');
  const [editPrice, setEditPrice] = useState('0');
  const [editCategory, setEditCategory] = useState('Lainnya');
  
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({ light: '#0a7ea4', dark: '#0a7ea4' }, 'tint');
  const cardBg = useThemeColor({ light: '#f0f0f0', dark: '#2a2d30' }, 'background');
  const itemBg = useThemeColor({ light: '#f9f9f9', dark: '#2a2d30' }, 'background');
  const inputBg = useThemeColor({ light: '#f0f0f0', dark: '#353a3f' }, 'background');
  const modalBg = useThemeColor({ light: '#ffffff', dark: '#252729' }, 'background');
  const buttonBg = useThemeColor({ light: '#e8e8e8', dark: '#3a3f44' }, 'background');
  const badgeBg = useThemeColor({ light: '#e0e0e0', dark: '#454a4f' }, 'background');
  const badgeText = useThemeColor({ light: '#666', dark: '#c0c0c0' }, 'text');

  const categories = ['Makanan', 'Minuman', 'Sayuran', 'Buah', 'Daging', 'Bumbu', 'Lainnya'];

  const addItem = () => {
    if (inputText.trim()) {
      setEditText(inputText.trim());
      setEditQuantity('1');
      setEditPrice('0');
      setEditCategory('Lainnya');
      setEditingItem(null);
      setModalVisible(true);
      setInputText('');
    }
  };

  const saveItem = () => {
    if (!editText.trim()) return;

    const itemData = {
      text: editText.trim(),
      quantity: parseInt(editQuantity) || 1,
      price: parseFloat(editPrice) || 0,
      category: editCategory,
      completed: false,
    };

    if (editingItem) {
      setItems(items.map(item => 
        item.id === editingItem.id 
          ? { ...item, ...itemData }
          : item
      ));
    } else {
      setItems([...items, {
        id: Date.now().toString(),
        ...itemData
      }]);
    }
    
    setModalVisible(false);
    setEditingItem(null);
  };

  const openEditModal = (item: ShoppingItem) => {
    setEditingItem(item);
    setEditText(item.text);
    setEditQuantity(item.quantity.toString());
    setEditPrice(item.price.toString());
    setEditCategory(item.category);
    setModalVisible(true);
  };

  const toggleItem = (id: string) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, completed: !item.completed } : item
    ));
  };

  const deleteItem = (id: string) => {
    Alert.alert(
      'Hapus Item',
      'Yakin mau hapus item ini?',
      [
        { text: 'Batal', style: 'cancel' },
        { text: 'Hapus', style: 'destructive', onPress: () => {
          setItems(items.filter(item => item.id !== id));
        }}
      ]
    );
  };

  const updateQuantity = (id: string, delta: number) => {
    setItems(items.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const totalPrice = items.reduce((sum, item) => 
    sum + (item.price * item.quantity), 0
  );

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const completedItems = items.filter(item => item.completed).length;

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title" style={styles.title}>Shopping List</ThemedText>
      
      <View style={styles.statsContainer}>
        <View style={[styles.statBox, { backgroundColor: cardBg }]}>
          <ThemedText style={styles.statNumber}>{items.length}</ThemedText>
          <ThemedText style={styles.statLabel}>Item</ThemedText>
        </View>
        <View style={[styles.statBox, { backgroundColor: cardBg }]}>
          <ThemedText style={styles.statNumber}>{totalItems}</ThemedText>
          <ThemedText style={styles.statLabel}>Total Qty</ThemedText>
        </View>
        <View style={[styles.statBox, { backgroundColor: cardBg }]}>
          <ThemedText style={styles.statNumber}>{completedItems}</ThemedText>
          <ThemedText style={styles.statLabel}>Selesai</ThemedText>
        </View>
        <View style={[styles.statBox, { backgroundColor: cardBg }]}>
          <ThemedText style={styles.statNumber}>Rp {totalPrice.toLocaleString('id-ID')}</ThemedText>
          <ThemedText style={styles.statLabel}>Total</ThemedText>
        </View>
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={[styles.input, { backgroundColor: inputBg, color: textColor, borderWidth: 1, borderColor: buttonBg }]}
          placeholder="Tambah item belanjaan..."
          placeholderTextColor="#888"
          value={inputText}
          onChangeText={setInputText}
          onSubmitEditing={addItem}
        />
        <TouchableOpacity 
          style={[styles.addButton, { backgroundColor: tintColor }]}
          onPress={addItem}
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={items}
        keyExtractor={item => item.id}
        style={styles.list}
        renderItem={({ item }) => (
          <View style={[styles.itemContainer, { backgroundColor: itemBg }]}>
            <TouchableOpacity 
              style={styles.itemContent}
              onPress={() => toggleItem(item.id)}
            >
              <View style={[
                styles.checkbox, 
                { borderColor: tintColor },
                item.completed && { backgroundColor: tintColor }
              ]}>
                {item.completed && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <View style={styles.itemDetails}>
                <ThemedText style={[
                  styles.itemText,
                  item.completed && styles.completedText
                ]}>
                  {item.text}
                </ThemedText>
                <View style={styles.itemMeta}>
                  <Text style={[styles.categoryBadge, { backgroundColor: badgeBg, color: badgeText }]}>{item.category}</Text>
                  {item.price > 0 && (
                    <ThemedText style={styles.priceText}>
                      Rp {(item.price * item.quantity).toLocaleString('id-ID')}
                    </ThemedText>
                  )}
                </View>
              </View>
            </TouchableOpacity>
            
            <View style={[styles.quantityContainer, { backgroundColor: buttonBg }]}>
              <TouchableOpacity 
                onPress={() => updateQuantity(item.id, -1)}
                style={styles.qtyButton}
              >
                <Text style={[styles.qtyButtonText, { color: textColor }]}>−</Text>
              </TouchableOpacity>
              <Text style={[styles.quantityText, { color: textColor }]}>{item.quantity}</Text>
              <TouchableOpacity 
                onPress={() => updateQuantity(item.id, 1)}
                style={styles.qtyButton}
              >
                <Text style={[styles.qtyButtonText, { color: textColor }]}>+</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              onPress={() => openEditModal(item)}
              style={styles.editButton}
            >
              <Text style={styles.editText}>✏️</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              onPress={() => deleteItem(item.id)}
              style={styles.deleteButton}
            >
              <Text style={styles.deleteText}>🗑️</Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={
          <ThemedText style={styles.emptyText}>
            Belum ada item belanjaan
          </ThemedText>
        }
      />

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: modalBg }]}>
            <ThemedText type="subtitle" style={styles.modalTitle}>
              {editingItem ? 'Edit Item' : 'Tambah Item'}
            </ThemedText>

            <TextInput
              style={[styles.modalInput, { backgroundColor: inputBg, color: textColor, borderWidth: 1, borderColor: buttonBg }]}
              placeholder="Nama item"
              placeholderTextColor="#888"
              value={editText}
              onChangeText={setEditText}
            />

            <View style={styles.modalRow}>
              <View style={styles.modalHalf}>
                <ThemedText style={styles.modalLabel}>Jumlah</ThemedText>
                <TextInput
                  style={[styles.modalInput, { backgroundColor: inputBg, color: textColor, borderWidth: 1, borderColor: buttonBg }]}
                  placeholder="1"
                  placeholderTextColor="#888"
                  keyboardType="numeric"
                  value={editQuantity}
                  onChangeText={setEditQuantity}
                />
              </View>
              <View style={styles.modalHalf}>
                <ThemedText style={styles.modalLabel}>Harga (Rp)</ThemedText>
                <TextInput
                  style={[styles.modalInput, { backgroundColor: inputBg, color: textColor, borderWidth: 1, borderColor: buttonBg }]}
                  placeholder="0"
                  placeholderTextColor="#888"
                  keyboardType="numeric"
                  value={editPrice}
                  onChangeText={setEditPrice}
                />
              </View>
            </View>

            <ThemedText style={styles.modalLabel}>Kategori</ThemedText>
            <View style={styles.categoryGrid}>
              {categories.map(cat => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryButton,
                    { backgroundColor: editCategory === cat ? tintColor : buttonBg }
                  ]}
                  onPress={() => setEditCategory(cat)}
                >
                  <Text style={[
                    styles.categoryButtonText,
                    { color: editCategory === cat ? 'white' : textColor },
                    editCategory === cat && styles.categoryButtonTextActive
                  ]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton, { backgroundColor: buttonBg }]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={[styles.cancelButtonText, { color: textColor }]}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton, { backgroundColor: tintColor }]}
                onPress={saveItem}
              >
                <Text style={styles.saveButtonText}>Simpan</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    marginBottom: 15,
    marginTop: 40,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 8,
  },
  statBox: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 11,
    opacity: 0.7,
    marginTop: 2,
  },
  inputContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    gap: 10,
  },
  input: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
  },
  addButton: {
    width: 50,
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  addButtonText: {
    color: 'white',
    fontSize: 28,
    fontWeight: 'bold',
  },
  list: {
    flex: 1,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  itemContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  itemDetails: {
    flex: 1,
  },
  itemText: {
    fontSize: 16,
    marginBottom: 4,
  },
  itemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categoryBadge: {
    fontSize: 11,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  priceText: {
    fontSize: 12,
    fontWeight: '600',
  },
  completedText: {
    textDecorationLine: 'line-through',
    opacity: 0.5,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 6,
    marginRight: 8,
  },
  qtyButton: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  quantityText: {
    fontSize: 14,
    fontWeight: 'bold',
    minWidth: 24,
    textAlign: 'center',
  },
  editButton: {
    padding: 8,
  },
  editText: {
    fontSize: 18,
  },
  deleteButton: {
    padding: 8,
  },
  deleteText: {
    fontSize: 18,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    opacity: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    borderRadius: 12,
    padding: 20,
    width: '85%',
    maxWidth: 400,
  },
  modalTitle: {
    marginBottom: 20,
    textAlign: 'center',
  },
  modalInput: {
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
    marginBottom: 15,
  },
  modalRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 15,
  },
  modalHalf: {
    flex: 1,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  categoryButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  categoryButtonText: {
    fontSize: 13,
  },
  categoryButtonTextActive: {
    color: 'white',
    fontWeight: '600',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  modalButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    // backgroundColor set dynamically
  },
  cancelButtonText: {
    fontWeight: '600',
  },
  saveButton: {
    // backgroundColor set dynamically
  },
  saveButtonText: {
    color: 'white',
    fontWeight: '600',
  },
});

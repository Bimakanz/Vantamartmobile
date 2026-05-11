import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  Image, 
  TouchableOpacity, 
  TextInput, 
  ActivityIndicator, 
  RefreshControl,
  Modal,
  SafeAreaView
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { API_ENDPOINTS } from '../../constants/Api';

export default function CatalogScreen() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useFocusEffect(
    useCallback(() => {
      // @ts-ignore
      if (global.orderSuccess) {
        setShowSuccessModal(true);
        // @ts-ignore
        global.orderSuccess = false;
      }
    }, [])
  );

  const fetchProducts = async () => {
    try {
      const response = await fetch(API_ENDPOINTS.products);
      const data = await response.json();
      if (data && data.success) {
        setProducts(data.data || []);
      }
    } catch (error) {
      console.log("Fetch products error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchProducts();
  }, []);

  const filteredProducts = products.filter((p: any) => {
    return p.name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const renderProduct = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.cardWrapper}
      onPress={() => router.push({
        pathname: '/details',
        params: { 
          id: item.id,
          name: item.name,
          price: item.price,
          description: item.description,
          image: item.image,
          stock: item.stock
        }
      })}
    >
      <View style={styles.cardShadow}>
        <View style={styles.productCard}>
          <View style={styles.imageContainer}>
            {item.image ? (
              <Image source={{ uri: item.image }} style={styles.productImage} />
            ) : (
              <View style={styles.noImage}>
                <Ionicons name="image-outline" size={40} color="#333" />
              </View>
            )}
            <View style={styles.priceTag}>
              <Text style={styles.priceText}>BTC {item.price}</Text>
            </View>
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.productName}>{item.name.toUpperCase()}</Text>
            <View style={styles.stockRow}>
              <Text style={styles.stockLabel}>{item.stock} ITEMS LEFT</Text>
              <Ionicons name="chevron-forward" size={16} color="#a855f7" />
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  const EmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="search-outline" size={80} color="#333" />
      <Text style={styles.emptyTitle}>NO ITEMS FOUND</Text>
      <Text style={styles.emptySubtitle}>System could not locate any matching items in the database.</Text>
      <TouchableOpacity style={styles.retryBtn} onPress={fetchProducts}>
        <Text style={styles.retryBtnText}>RELOAD SYSTEM</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#a855f7" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        {/* TITLE SECTION: Just Title */}
        <View style={styles.titleRow}>
          <Text style={styles.title}>VANTA{"\n"}CATALOG</Text>
        </View>

        {/* SEARCH BAR */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#fff" />
          <TextInput 
            placeholder="SEARCH REGISTRY..." 
            placeholderTextColor="#666"
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <FlatList
        data={filteredProducts}
        renderItem={renderProduct}
        keyExtractor={(item: any) => item.id.toString()}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#a855f7" />
        }
        ListEmptyComponent={<EmptyState />}
      />

      {/* Success Modal */}
      <Modal visible={showSuccessModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.successCard}>
            <Text style={styles.successTitle}>PURCHASE SUCCESSFUL</Text>
            <View style={styles.divider} />
            <TouchableOpacity 
              style={styles.confirmBtn} 
              onPress={() => setShowSuccessModal(false)}
            >
              <Text style={styles.confirmBtnText}>CONFIRMED</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    padding: 20,
    paddingBottom: 10,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  titleRow: {
    marginBottom: 20,
  },
  title: {
    color: '#fff',
    fontSize: 42,
    fontWeight: '900',
    lineHeight: 40,
    letterSpacing: -2,
  },
  userInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  userNameHeader: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  },
  userBadgeTiny: {
    width: 20,
    height: 20,
    backgroundColor: '#a855f7',
    borderWidth: 1,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userInitialTiny: {
    color: '#000',
    fontWeight: '900',
    fontSize: 10,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111',
    borderWidth: 3,
    borderColor: '#fff',
    paddingHorizontal: 15,
    height: 55,
  },
  searchInput: {
    flex: 1,
    color: '#fff',
    marginLeft: 10,
    fontWeight: '700',
  },
  listContent: {
    padding: 20,
    paddingTop: 10,
    paddingBottom: 100,
  },
  cardWrapper: {
    width: '48%',
    marginBottom: 20,
  },
  cardShadow: {
    backgroundColor: '#a855f7',
  },
  productCard: {
    backgroundColor: '#000',
    borderWidth: 3,
    borderColor: '#fff',
    marginTop: -5,
    marginLeft: -5,
  },
  imageContainer: {
    height: 150,
    backgroundColor: '#111',
    borderBottomWidth: 3,
    borderColor: '#fff',
    position: 'relative',
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  noImage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priceTag: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: '#fff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 2,
    borderColor: '#000',
  },
  priceText: {
    color: '#000',
    fontSize: 12,
    fontWeight: '900',
  },
  cardInfo: {
    padding: 12,
  },
  productName: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '900',
    marginBottom: 8,
    height: 40,
  },
  stockRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stockLabel: {
    color: '#a855f7',
    fontSize: 10,
    fontWeight: '900',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '900',
    marginTop: 20,
  },
  emptySubtitle: {
    color: '#666',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 20,
  },
  retryBtn: {
    marginTop: 30,
    borderWidth: 2,
    borderColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  retryBtnText: {
    color: '#fff',
    fontWeight: '900',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  successCard: {
    backgroundColor: '#000',
    borderWidth: 5,
    borderColor: '#fff',
    padding: 40,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#a855f7',
    shadowOffset: { width: 15, height: 15 },
    shadowOpacity: 1,
    shadowRadius: 0,
  },
  successTitle: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '900',
    textAlign: 'center',
  },
  divider: {
    height: 4,
    backgroundColor: '#fff',
    width: '100%',
    marginVertical: 30,
  },
  confirmBtn: {
    backgroundColor: '#a855f7',
    paddingVertical: 20,
    paddingHorizontal: 40,
    borderWidth: 3,
    borderColor: '#fff',
  },
  confirmBtnText: {
    color: '#000',
    fontSize: 20,
    fontWeight: '900',
  },
});

import React, { useState, useCallback, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Image, 
  TouchableOpacity, 
  SafeAreaView, 
  Dimensions, 
  Modal, 
  TextInput,
  Alert,
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS } from '../constants/Api';

const { width, height } = Dimensions.get('window');

export default function DetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [product, setProduct] = useState<any>({
    id: params.id,
    name: params.name || 'UNKNOWN PRODUCT',
    description: params.description || 'No description available.',
    price: parseFloat(params.price as string) || 0,
    image: params.image || null,
    stock: parseInt(params.stock as string) || 0
  });

  const fetchProductDetail = async () => {
    try {
      const response = await fetch(`${API_ENDPOINTS.products}/${params.id}`);
      const data = await response.json();
      if (data.success) {
        const p = data.product;
        setProduct({
          id: p.id,
          name: p.nama_barang,
          description: p.deskripsi,
          price: p.harga,
          image: p.gambar,
          stock: p.stok
        });
      }
    } catch (error) {
      console.log("Refresh product detail error:", error);
    } finally {
      setRefreshing(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchProductDetail();
  }, []);

  const totalPrice = (product.price * quantity).toFixed(4);

  const handleOrder = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('user_token');
      if (!token) {
        Alert.alert('ACCESS DENIED', 'PLEASE LOGIN TO CONTINUE');
        setLoading(false);
        return;
      }

      const response = await fetch(API_ENDPOINTS.checkout, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          product_id: product.id,
          quantity: quantity,
          payment_method: paymentMethod === 'TRANSFER' ? 'Transfer' : 'COD'
        })
      });

      const data = await response.json();
      console.log("Checkout Response:", data);

      if (data.success) {
        setLoading(false);
        setShowOrderModal(false);
        
        // Set global flag for catalog success notification
        // @ts-ignore
        global.orderSuccess = true;
        
        // Redirect to Catalog
        router.replace('/(tabs)');
      } else {
        setLoading(false);
        Alert.alert('TRANSACTION FAILED', data.message || 'COULD NOT COMPLETE PURCHASE');
      }
    } catch (error: any) {
      setLoading(false);
      console.log("Checkout Error Detail:", error);
      Alert.alert('CONNECTION ERROR', 'FAILED TO REACH THE SERVER: ' + error.message);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={28} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>PRODUCT INFO</Text>
        </View>

        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#a855f7" />
          }
        >
          <View style={styles.detailCard}>
            <View style={styles.imageWrapper}>
              {product.image ? (
                <Image source={{ uri: product.image }} style={styles.productImage} resizeMode="cover" />
              ) : (
                <View style={styles.noImage}>
                  <Text style={styles.noImageText}>NO IMAGE</Text>
                </View>
              )}
            </View>

            <View style={styles.infoSection}>
              <Text style={styles.productName}>{product.name}</Text>
              <Text style={styles.priceText}>BTC {product.price}</Text>
              
              <View style={styles.divider} />
              
              <Text style={styles.sectionLabel}>DESCRIPTION</Text>
              <Text style={styles.descriptionText}>{product.description}</Text>
              
              <View style={styles.divider} />
              
              <View style={styles.stockRow}>
                <Text style={styles.stockLabel}>AVAILABILITY</Text>
                <View style={styles.stockBadge}>
                  <Text style={styles.stockText}>{product.stock} UNITS</Text>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity 
            style={{ width: '100%' }} 
            onPress={() => setShowOrderModal(true)}
            disabled={product.stock <= 0}
          >
            <View style={styles.orderBtnShadow}>
              <View style={[styles.orderBtn, product.stock <= 0 && { opacity: 0.5 }]}>
                <Text style={styles.orderBtnText}>
                  {product.stock <= 0 ? 'OUT OF STOCK' : 'PLACE ORDER NOW'}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* Order Modal */}
      <Modal
        visible={showOrderModal}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.orderModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>CONFIRM ORDER</Text>
              <TouchableOpacity onPress={() => setShowOrderModal(false)}>
                <Ionicons name="close" size={30} color="#fff" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalContent}>
              <View style={styles.modalInputGroup}>
                <Text style={styles.modalLabel}>QUANTITY</Text>
                <View style={styles.qtyContainer}>
                  <TouchableOpacity 
                    onPress={() => setQuantity(Math.max(1, quantity - 1))}
                    style={styles.qtyBtn}
                  >
                    <Text style={styles.qtyBtnText}>-</Text>
                  </TouchableOpacity>
                  <Text style={styles.qtyVal}>{quantity}</Text>
                  <TouchableOpacity 
                    onPress={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    style={styles.qtyBtn}
                  >
                    <Text style={styles.qtyBtnText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.modalInputGroup}>
                <Text style={styles.modalLabel}>PAYMENT METHOD</Text>
                <View style={styles.payMethods}>
                  <TouchableOpacity 
                    onPress={() => setPaymentMethod('COD')}
                    style={[styles.payBtn, paymentMethod === 'COD' && styles.payBtnActive]}
                  >
                    <Text style={[styles.payBtnText, paymentMethod === 'COD' && styles.payBtnTextActive]}>COD</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    onPress={() => setPaymentMethod('TRANSFER')}
                    style={[styles.payBtn, paymentMethod === 'TRANSFER' && styles.payBtnActive]}
                  >
                    <Text style={[styles.payBtnText, paymentMethod === 'TRANSFER' && styles.payBtnTextActive]}>TRANSFER</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.summaryBox}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>UNIT PRICE</Text>
                  <Text style={styles.summaryVal}>BTC {product.price}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={[styles.summaryLabel, { fontWeight: '900', color: '#fff' }]}>TOTAL</Text>
                  <Text style={styles.totalVal}>BTC {totalPrice}</Text>
                </View>
              </View>

              <TouchableOpacity onPress={handleOrder} disabled={loading}>
                <View style={styles.confirmBtnShadow}>
                  <View style={styles.confirmBtn}>
                    {loading ? (
                      <ActivityIndicator color="#000" />
                    ) : (
                      <Text style={styles.confirmBtnText}>CONFIRM TRANSACTION</Text>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    gap: 15,
  },
  backBtn: {
    width: 45,
    height: 45,
    backgroundColor: '#111',
    borderWidth: 2,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 2,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  detailCard: {
    backgroundColor: '#111',
    borderWidth: 4,
    borderColor: '#fff',
    padding: 15,
    shadowColor: '#fff',
    shadowOffset: { width: 8, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 5,
  },
  imageWrapper: {
    width: '100%',
    height: 300,
    backgroundColor: '#222',
    borderWidth: 3,
    borderColor: '#fff',
    marginBottom: 20,
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  noImage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.2,
  },
  noImageText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '900',
  },
  infoSection: {
    padding: 10,
  },
  productName: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '900',
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  priceText: {
    color: '#a855f7',
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 20,
  },
  divider: {
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.1)',
    marginVertical: 20,
  },
  sectionLabel: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
    opacity: 0.5,
    marginBottom: 10,
    letterSpacing: 1,
  },
  descriptionText: {
    color: '#fff',
    fontSize: 16,
    lineHeight: 24,
    opacity: 0.8,
  },
  stockRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  stockLabel: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '900',
  },
  stockBadge: {
    backgroundColor: '#a855f7',
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderWidth: 2,
    borderColor: '#fff',
  },
  stockText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '900',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#000',
    padding: 20,
    borderTopWidth: 3,
    borderTopColor: '#fff',
  },
  orderBtnShadow: {
    backgroundColor: '#fff',
  },
  orderBtn: {
    backgroundColor: '#a855f7',
    padding: 18,
    borderWidth: 3,
    borderColor: '#fff',
    alignItems: 'center',
    marginTop: -6,
    marginLeft: -6,
    marginRight: 6,
    marginBottom: 6,
  },
  orderBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 1,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'flex-end',
  },
  orderModal: {
    backgroundColor: '#111',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderWidth: 4,
    borderColor: '#fff',
    padding: 25,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  modalTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '900',
  },
  modalContent: {
    gap: 30,
  },
  modalInputGroup: {
    gap: 15,
  },
  modalLabel: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
    opacity: 0.5,
  },
  qtyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#000',
    borderWidth: 3,
    borderColor: '#fff',
    width: '100%',
    justifyContent: 'space-between',
    padding: 5,
  },
  qtyBtn: {
    width: 50,
    height: 50,
    backgroundColor: '#a855f7',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  qtyBtnText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '900',
  },
  qtyVal: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '900',
  },
  payMethods: {
    flexDirection: 'row',
    gap: 15,
  },
  payBtn: {
    flex: 1,
    padding: 15,
    borderWidth: 3,
    borderColor: '#fff',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  payBtnActive: {
    backgroundColor: '#fff',
  },
  payBtnText: {
    color: '#fff',
    fontWeight: '900',
  },
  payBtnTextActive: {
    color: '#000',
  },
  summaryBox: {
    backgroundColor: '#222',
    padding: 20,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#fff',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryLabel: {
    color: '#fff',
    opacity: 0.6,
    fontWeight: '700',
  },
  summaryVal: {
    color: '#fff',
    fontWeight: '900',
  },
  totalVal: {
    color: '#a855f7',
    fontSize: 22,
    fontWeight: '900',
  },
  confirmBtnShadow: {
    backgroundColor: '#fff',
  },
  confirmBtn: {
    backgroundColor: '#a855f7',
    padding: 20,
    borderWidth: 3,
    borderColor: '#fff',
    alignItems: 'center',
    marginTop: -8,
    marginLeft: -8,
    marginRight: 8,
    marginBottom: 8,
  },
  confirmBtnText: {
    color: '#000',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 2,
  }
});

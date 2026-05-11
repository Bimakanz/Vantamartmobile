import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  SafeAreaView, 
  TouchableOpacity, 
  Dimensions, 
  ActivityIndicator, 
  RefreshControl 
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS } from '../constants/Api';

const { width } = Dimensions.get('window');

export default function HistoryDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [trx, setTrx] = useState({
    id: params.id,
    product_name: params.product_name || 'UNKNOWN',
    quantity: params.quantity || '0',
    total_price: params.total_price || '0',
    payment_method: params.payment_method || 'N/A',
    status: params.status || 'PENDING',
    date: params.date || 'N/A'
  });

  const fetchLatestData = async () => {
    try {
      const token = await AsyncStorage.getItem('user_token');
      if (!token) return;

      const response = await fetch(`${API_ENDPOINTS.history}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        }
      });
      const data = await response.json();
      if (data.success) {
        // Find this specific transaction in the list
        const currentTrx = data.data.find((t: any) => t.id.toString() === params.id?.toString());
        if (currentTrx) {
          setTrx({
            id: currentTrx.id,
            product_name: currentTrx.vanmart.nama_barang,
            quantity: currentTrx.jumlah,
            total_price: currentTrx.total_harga,
            payment_method: currentTrx.metode_pembayaran,
            status: currentTrx.status,
            date: currentTrx.created_at
          });
        }
      }
    } catch (error) {
      console.log("Refresh history detail error:", error);
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchLatestData();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={28} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>ORDER RECEIPT</Text>
        </View>

        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#a855f7" />
          }
        >
          <View style={styles.receiptCard}>
            <View style={styles.receiptHeader}>
              <Text style={styles.brandText}>VANTAMART OFFICIAL</Text>
              <Text style={styles.idText}>ID: #{trx.id}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Text style={styles.label}>PRODUCT</Text>
              <Text style={styles.value}>{trx.product_name.toString().toUpperCase()}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.label}>QUANTITY</Text>
              <Text style={styles.value}>x{trx.quantity}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.label}>PURCHASE DATE</Text>
              <Text style={styles.value}>{trx.date}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.label}>PAYMENT METHOD</Text>
              <Text style={styles.value}>{trx.payment_method.toString().toUpperCase()}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.statusSection}>
              <Text style={styles.label}>CURRENT STATUS</Text>
              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>{trx.status.toString().toUpperCase()}</Text>
              </View>
            </View>

            <View style={[styles.divider, { backgroundColor: '#a855f7' }]} />

            <View style={styles.totalSection}>
              <Text style={styles.totalLabel}>TOTAL SETTLEMENT</Text>
              <Text style={styles.totalValue}>BTC {trx.total_price}</Text>
            </View>

            <Text style={styles.footerNote}>
              THANK YOU FOR YOUR TRUST.{"\n"}
              THIS TRANSACTION IS ENCRYPTED AND FINAL.
            </Text>
          </View>

          <TouchableOpacity style={styles.backToHistoryBtn} onPress={() => router.back()}>
            <Text style={styles.backBtnText}>RETURN TO HISTORY</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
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
  },
  receiptCard: {
    backgroundColor: '#111',
    borderWidth: 4,
    borderColor: '#fff',
    padding: 25,
    shadowColor: '#a855f7',
    shadowOffset: { width: 10, height: 10 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 10,
  },
  receiptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  brandText: {
    color: '#a855f7',
    fontSize: 12,
    fontWeight: '900',
  },
  idText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
    opacity: 0.5,
  },
  divider: {
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.1)',
    marginVertical: 20,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  label: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
    opacity: 0.4,
  },
  value: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'right',
    flex: 1,
    marginLeft: 20,
  },
  statusSection: {
    alignItems: 'center',
    marginVertical: 10,
  },
  statusBadge: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 8,
    marginTop: 10,
    borderWidth: 2,
    borderColor: '#a855f7',
  },
  statusText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '900',
  },
  totalSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 10,
  },
  totalLabel: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '900',
  },
  totalValue: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '900',
  },
  footerNote: {
    color: '#fff',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 30,
    opacity: 0.3,
    fontWeight: '700',
    lineHeight: 16,
  },
  backToHistoryBtn: {
    marginTop: 30,
    backgroundColor: '#111',
    borderWidth: 2,
    borderColor: '#fff',
    padding: 20,
    alignItems: 'center',
  },
  backBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 2,
  },
});

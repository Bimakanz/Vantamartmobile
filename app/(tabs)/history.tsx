import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator, 
  RefreshControl,
  SafeAreaView 
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS } from '../../constants/Api';

export default function HistoryScreen() {
  const router = useRouter();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchHistory = async () => {
    try {
      const token = await AsyncStorage.getItem('user_token');
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await fetch(API_ENDPOINTS.history, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        }
      });
      const data = await response.json();
      if (data.success) {
        setTransactions(data.data || []);
      }
    } catch (error) {
      console.log("Fetch history error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchHistory();

    // Use reliable polling every 3 seconds for realtime updates
    // This entirely avoids the pusher-js compatibility issues on React Native
    const intervalId = setInterval(() => {
      fetchHistory();
    }, 3000);

    return () => clearInterval(intervalId);
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchHistory();
  }, []);

  const getStatusColor = (status: string) => {
    const s = (status || 'PENDING').toUpperCase();
    switch (s) {
      case 'SUCCESS':
      case 'COMPLETED': return '#22c55e';
      case 'PENDING':
      case 'PROCESSING': return '#f59e0b';
      case 'FAILED': return '#ef4444';
      default: return '#a855f7';
    }
  };

  const renderTransaction = ({ item }: { item: any }) => {
    const productName = item.vanmart?.nama_barang || 'UNKNOWN PRODUCT';
    const status = item.status || 'PENDING';
    const date = item.created_at ? item.created_at.split('T')[0] : 'N/A';

    return (
      <TouchableOpacity 
        style={styles.trxWrapper}
        onPress={() => router.push({
          pathname: '/historyDetail',
          params: { 
            id: item.id,
            product_name: productName,
            quantity: item.jumlah,
            total_price: item.total_harga,
            payment_method: item.metode_pembayaran || 'N/A',
            status: status,
            date: date
          }
        })}
      >
        <View style={styles.trxCard}>
          <View style={styles.trxHeader}>
            <Text style={styles.dateText}>{date}</Text>
            <View style={[styles.statusBadge, { borderColor: getStatusColor(status) }]}>
              <Text style={[styles.statusText, { color: getStatusColor(status) }]}>
                {status.toUpperCase()}
              </Text>
            </View>
          </View>

          <Text style={styles.productTitle}>{productName.toUpperCase()}</Text>
          
          <View style={styles.trxFooter}>
            <Text style={styles.qtyText}>{item.jumlah || 0} UNIT</Text>
            <Text style={styles.totalText}>BTC {item.total_harga || 0}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const EmptyHistory = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyCircle}>
        <Ionicons name="receipt-outline" size={60} color="#fff" />
      </View>
      <Text style={styles.emptyTitle}>NO ORDERS YET</Text>
      <Text style={styles.emptySubtitle}>Your ledger is empty. Go ahead and make your first acquisition!</Text>
      <TouchableOpacity 
        style={styles.shopBtn} 
        onPress={() => router.push('/(tabs)')}
      >
        <Text style={styles.shopBtnText}>START SHOPPING</Text>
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
        <Text style={styles.title}>ORDER{"\n"}HISTORY</Text>
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>TOTAL ORDERS</Text>
            <Text style={styles.statVal}>{transactions.length}</Text>
          </View>
        </View>
      </View>

      <FlatList
        data={transactions}
        renderItem={renderTransaction}
        keyExtractor={(item: any) => item.id ? item.id.toString() : Math.random().toString()}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#a855f7" />
        }
        ListEmptyComponent={<EmptyHistory />}
      />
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
    marginBottom: 10,
  },
  title: {
    color: '#fff',
    fontSize: 50,
    fontWeight: '900',
    lineHeight: 50,
    letterSpacing: -2,
  },
  statsRow: {
    marginTop: 20,
  },
  statBox: {
    backgroundColor: '#111',
    borderWidth: 2,
    borderColor: '#fff',
    padding: 15,
    width: '100%',
  },
  statLabel: {
    color: '#666',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  statVal: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '900',
  },
  listContent: {
    padding: 20,
    paddingTop: 0,
    paddingBottom: 100,
  },
  trxWrapper: {
    marginBottom: 20,
  },
  trxCard: {
    backgroundColor: '#111',
    borderWidth: 3,
    borderColor: '#fff',
    padding: 20,
    shadowColor: '#fff',
    shadowOffset: { width: 6, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 0,
  },
  trxHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  dateText: {
    color: '#666',
    fontSize: 12,
    fontWeight: '700',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 2,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '900',
  },
  productTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 20,
  },
  trxFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    borderTopWidth: 2,
    borderTopColor: 'rgba(255,255,255,0.1)',
    paddingTop: 15,
  },
  qtyText: {
    color: '#666',
    fontSize: 12,
    fontWeight: '900',
  },
  totalText: {
    color: '#a855f7',
    fontSize: 18,
    fontWeight: '900',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
  },
  emptyCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#111',
    borderWidth: 4,
    borderColor: '#a855f7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
  },
  emptyTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '900',
  },
  emptySubtitle: {
    color: '#666',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 10,
    paddingHorizontal: 50,
    lineHeight: 20,
  },
  shopBtn: {
    marginTop: 40,
    backgroundColor: '#fff',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderWidth: 3,
    borderColor: '#000',
  },
  shopBtnText: {
    color: '#000',
    fontWeight: '900',
    fontSize: 14,
  }
});

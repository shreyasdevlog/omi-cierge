import React, { useState, useEffect, useRef } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Animated,
  ActivityIndicator,
  Dimensions
} from 'react-native';
import {
  Shield,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Activity,
  User,
  LayoutDashboard,
  Calendar,
  ShieldCheck
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');
const API_URL = 'https://triazolic-scoffingly-madalynn.ngrok-free.dev/latest';

export default function App() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Animation for the pulsating dot
  const pulseAnim = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    // Start pulsating animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.4,
          duration: 2000,
          useNativeDriver: true,
        })
      ])
    ).start();

    // Polling logic
    const fetchData = async () => {
      try {
        const response = await fetch(API_URL);
        const data = await response.json();
        setReport(data);
        setLastUpdated(new Date());
      } catch (error) {
        console.error('Error fetching latest report:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData(); // Initial fetch
    const interval = setInterval(fetchData, 5000); // Poll every 5 seconds

    return () => clearInterval(interval);
  }, []);

  const renderFinancialCard = () => {
    if (!report) return null;

    const isRisk = report.financial_impact?.toLowerCase().includes('risk');
    const accentColor = isRisk ? '#FF5252' : '#4CAF50';
    const glowColor = isRisk ? 'rgba(255, 82, 82, 0.3)' : 'rgba(76, 175, 80, 0.3)';

    return (
      <View style={[styles.card, styles.glassContainer, { shadowColor: accentColor, shadowOpacity: 0.5, shadowRadius: 20 }]}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Financial Impact</Text>
          {isRisk ? <AlertCircle color="#FF5252" size={24} /> : <Shield color="#4CAF50" size={24} />}
        </View>

        <View style={styles.summaryContainer}>
          <Text style={[styles.summaryText, { color: accentColor }]}>
            {isRisk ? '⚠️ Risk Identified / Pre-Auth Needed' : '✅ Status Stable / No Action Needed'}
          </Text>
        </View>

        <View style={styles.impactContent}>
          <Text style={[styles.impactText, { color: '#94A3B8' }]}>
            {report.financial_impact || 'No Data'}
          </Text>
        </View>
        <View style={[styles.glowEffect, { backgroundColor: glowColor }]} />
      </View>
    );
  };

  const renderButlerActions = () => {
    return (
      <View style={[styles.card, styles.glassContainer]}>
        <Text style={styles.cardTitle}>Butler Actions</Text>
        <View style={styles.actionItem}>
          <Calendar color="#3B82F6" size={20} />
          <Text style={styles.actionText}>📅 Blocking calendar for: {report?.procedure_name || 'Standard Consultation'}</Text>
        </View>
        <View style={styles.actionItem}>
          <ShieldCheck color="#10B981" size={20} />
          <Text style={styles.actionText}>🛡️ Insurance rules cross-referenced</Text>
        </View>
      </View>
    );
  };

  const renderChecklist = () => {
    if (!report?.concierge_advice) return null;

    return (
      <View style={[styles.card, styles.glassContainer]}>
        <Text style={styles.cardTitle}>Concierge Advice</Text>
        {report.concierge_advice.map((item, index) => (
          <View key={index} style={styles.checklistItem}>
            <CheckCircle2 color="#4CAF50" size={20} />
            <Text style={styles.checklistText}>{item}</Text>
          </View>
        ))}
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <ActivityIndicator size="large" color="#4CAF50" />
      <Text style={styles.emptyText}>Awaiting Omi conversation...</Text>
      <Text style={styles.emptySubtext}>Waiting for live intelligence feed</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient
        colors={['#000000', '#111111']}
        style={styles.background}
      />

      <View style={styles.header}>
        <View style={styles.headerLeftContainer}>
          <View style={styles.headerLeft}>
            <Text style={styles.headerTitle}>Omi-cierge</Text>
            <Animated.View
              style={[
                styles.pulseDot,
                {
                  opacity: pulseAnim,
                  shadowColor: '#4CAF50',
                  shadowOffset: { width: 0, height: 0 },
                  shadowOpacity: 0.8,
                  shadowRadius: 10,
                }
              ]}
            />
            <Text style={styles.activeText}>Active</Text>
          </View>
          <Text style={styles.tagline}>Your Ambient Financial Guardian</Text>
        </View>
        <TouchableOpacity style={styles.profileButton}>
          <User color="#94A3B8" size={24} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {loading && !report ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#4CAF50" />
          </View>
        ) : report ? (
          <>
            {renderFinancialCard()}
            {renderChecklist()}
            {renderButlerActions()}
          </>
        ) : (
          renderEmptyState()
        )}
      </ScrollView>

      {/* Footer / Nav Bar Mock */}
      <View style={[styles.footer, styles.glassContainer]}>
        <LayoutDashboard color="#4CAF50" size={24} />
        <TrendingUp color="#94A3B8" size={24} />
        <Activity color="#94A3B8" size={24} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  background: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerLeftContainer: {
    flex: 1,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#F8FAFC',
    marginRight: 10,
    letterSpacing: -0.5,
  },
  tagline: {
    color: '#64748B',
    fontSize: 14,
    fontWeight: '500',
    marginTop: -2,
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4CAF50',
    marginRight: 6,
  },
  activeText: {
    color: '#4CAF50',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  glassContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 24,
  },
  card: {
    padding: 24,
    marginBottom: 20,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  summaryContainer: {
    marginBottom: 16,
  },
  summaryText: {
    fontSize: 18,
    fontWeight: '700',
  },
  impactContent: {
    zIndex: 1,
  },
  impactText: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 22,
    textAlign: 'left',
  },
  glowEffect: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    top: '50%',
    left: '50%',
    transform: [{ translateX: -100 }, { translateY: -100 }],
    opacity: 0.1,
  },
  checklistItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    gap: 12,
  },
  checklistText: {
    color: '#E2E8F0',
    fontSize: 15,
    lineHeight: 22,
    flex: 1,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    padding: 12,
    borderRadius: 12,
  },
  actionText: {
    color: '#CBD5E1',
    fontSize: 14,
    fontWeight: '500',
  },
  loadingContainer: {
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    marginTop: 100,
  },
  emptyText: {
    color: '#F8FAFC',
    fontSize: 20,
    fontWeight: '600',
    marginTop: 20,
    textAlign: 'center',
  },
  emptySubtext: {
    color: '#64748B',
    fontSize: 16,
    marginTop: 8,
    textAlign: 'center',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    height: 70,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
});

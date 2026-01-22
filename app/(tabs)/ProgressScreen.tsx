import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import Svg, { Circle, Text as SvgText, Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase'; // Ensure this path is correct

const ProgressScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState<{ date: string; reps: number }[]>([]);
  const [totalReps, setTotalReps] = useState(0);

  const screenWidth = Dimensions.get('window').width;
  const chartWidth = screenWidth - 64;
  const chartHeight = 180;

  useEffect(() => {
    const fetchSessionData = async () => {
      try {
        const user = auth.currentUser;
        if (!user) return;

        // Query the last 7 sessions for the logged-in user
        const q = query(
          collection(db, 'sessions'),
          where('userId', '==', user.uid),
          orderBy('timestamp', 'desc'),
          limit(7)
        );

        const querySnapshot = await getDocs(q);
        const fetchedData: { date: string; reps: number }[] = [];
        let total = 0;

        querySnapshot.forEach((doc) => {
          const data = doc.data();
          total += data.reps || 0;
          
          // Format date (e.g., getting 'Mon' from timestamp)
          const dateLabel = data.timestamp 
            ? new Date(data.timestamp.seconds * 1000).toLocaleDateString('en-US', { weekday: 'short' })
            : '---';

          fetchedData.push({
            date: dateLabel,
            reps: data.reps || 0,
          });
        });

        // We reverse it so the chart goes from Left (Oldest) to Right (Newest)
        setChartData(fetchedData.reverse());
        setTotalReps(total);
      } catch (error) {
        console.error("Error fetching progress:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSessionData();
  }, []);

  // --- Chart Logic ---
  const maxReps = Math.max(...chartData.map((d) => d.reps), 1);
  const points = chartData.map((d, i) => ({
    x: (i / Math.max(chartData.length - 1, 1)) * chartWidth,
    y: chartHeight - (d.reps / maxReps) * chartHeight,
  }));

  const linePath = points.reduce((acc, p, i) => 
    i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`, ""
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0D9488" />
        <Text style={{ marginTop: 10, color: '#64748B' }}>Fetching your recovery data...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <Text style={styles.title}>Your Progress</Text>
        <Text style={styles.subtitle}>Real-time recovery tracking</Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{totalReps}</Text>
          <Text style={styles.statLabel}>Total Reps</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{chartData.length}</Text>
          <Text style={styles.statLabel}>Sessions</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Reps Over Time</Text>
        {chartData.length > 0 ? (
          <View style={styles.chartWrapper}>
            <Svg width={chartWidth} height={chartHeight + 30}>
              <Path d={linePath} fill="none" stroke="#0D9488" strokeWidth={3} />
              {points.map((p, i) => (
                <React.Fragment key={i}>
                  <Circle cx={p.x} cy={p.y} r={5} fill="#0D9488" />
                  <SvgText x={p.x} y={chartHeight + 25} fontSize="10" fill="#9CA3AF" textAnchor="middle">
                    {chartData[i].date}
                  </SvgText>
                </React.Fragment>
              ))}
            </Svg>
          </View>
        ) : (
          <Text style={styles.emptyText}>No sessions recorded yet. Start your first exercise!</Text>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { paddingHorizontal: 20, marginBottom: 20 },
  title: { fontSize: 28, fontWeight: '700', color: '#0F172A' },
  subtitle: { fontSize: 15, color: '#64748B' },
  statsContainer: { flexDirection: 'row', paddingHorizontal: 16, gap: 10, marginBottom: 20 },
  statCard: { flex: 1, backgroundColor: '#fff', borderRadius: 16, padding: 16, alignItems: 'center', elevation: 2 },
  statValue: { fontSize: 22, fontWeight: '700', color: '#0D9488' },
  statLabel: { fontSize: 12, color: '#64748B', marginTop: 4 },
  card: { backgroundColor: '#fff', marginHorizontal: 16, borderRadius: 20, padding: 20, marginBottom: 16, elevation: 2 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#1E293B', marginBottom: 16 },
  chartWrapper: { alignItems: 'center', marginTop: 10 },
  emptyText: { textAlign: 'center', color: '#94A3B8', marginVertical: 20 },
});

export default ProgressScreen;
import { StyleSheet, ScrollView, Platform, Pressable, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { Text, View } from '@/components/Themed';
import { DatabaseService, Promotion, Guest } from '@/services/DatabaseService';
import { LuxuryButton } from '@/components/PremiumComponents';

export default function PerksScreen() {
  const [loading, setLoading] = useState(true);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await DatabaseService.init();
      // Add some dummy promotions if none exist
      const existingPromos = await DatabaseService.getPromotions();
      if (existingPromos.length === 0) {
        await DatabaseService.addPromotion({
          id: '1',
          title: 'ELITE PHOTOGRAPHY',
          description: 'Get 15% off wedding packages when you book this month.',
          discount_percent: 15,
          expiry: '2026-12-31',
          vendor_id: 'v1'
        });
        await DatabaseService.addPromotion({
          id: '2',
          title: 'VINTAGE FLORALS',
          description: 'Free bridal bouquet with any venue decor package.',
          discount_percent: 10,
          expiry: '2026-06-01',
          vendor_id: 'v2'
        });
      }
      
      const p = await DatabaseService.getPromotions();
      const g = await DatabaseService.getGuests();
      setPromotions(p);
      setGuests(g);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const totalReferrals = guests.filter(g => g.referred_by_id).length;
  const totalDiscountEarned = totalReferrals * 5;

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color="#C5A021" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>EXCLUSIVE PERKS</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>YOUR REFERRAL REWARDS</Text>
        <View style={styles.rewardCard}>
          <Text style={styles.rewardValue}>{totalDiscountEarned}%</Text>
          <Text style={styles.rewardLabel}>TOTAL DISCOUNT ACCUMULATED</Text>
          <Text style={styles.rewardSubtext}>From {totalReferrals} successful guest referrals</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>CURATED PROMOTIONS</Text>
        {promotions.map(promo => (
          <Pressable 
            key={promo.id} 
            style={styles.promoCard}
            onPress={() => DatabaseService.trackPromotionView('system', promo.id)}
          >
            <View style={styles.promoHeader}>
              <Text style={styles.promoTitle}>{promo.title}</Text>
              <View style={styles.discountBadge}>
                <Text style={styles.discountText}>{promo.discount_percent}% OFF</Text>
              </View>
            </View>
            <Text style={styles.promoDescription}>{promo.description}</Text>
            <Text style={styles.promoExpiry}>EXPIRES: {promo.expiry}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>APP SETTINGS</Text>
        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>CURRENCY</Text>
          <Text style={styles.settingValue}>USD ($)</Text>
        </View>
        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>LANGUAGE</Text>
          <Text style={styles.settingValue}>ENGLISH</Text>
        </View>
        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>VERSION</Text>
          <Text style={styles.settingValue}>1.0.0 PREMIUM</Text>
        </View>
      </View>
      
      <View style={{ padding: 20 }}>
        <LuxuryButton 
          title="LOG OUT" 
          onPress={() => {}} 
          style={{ backgroundColor: '#777' }}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFDD0',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFDD0',
  },
  header: {
    backgroundColor: '#001F3F',
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  headerTitle: {
    color: '#C5A021',
    fontSize: 20,
    fontWeight: '300',
    letterSpacing: 4,
  },
  section: {
    padding: 20,
    backgroundColor: 'transparent',
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#001F3F',
    letterSpacing: 2,
    marginBottom: 15,
    opacity: 0.6,
  },
  rewardCard: {
    backgroundColor: '#001F3F',
    padding: 30,
    alignItems: 'center',
    borderRadius: 2,
  },
  rewardValue: {
    fontSize: 48,
    color: '#C5A021',
    fontFamily: Platform.OS === 'ios' ? 'Bodoni 72' : 'serif',
  },
  rewardLabel: {
    color: '#FFFDD0',
    fontSize: 10,
    letterSpacing: 1,
    marginTop: 10,
  },
  rewardSubtext: {
    color: '#FFFDD0',
    fontSize: 9,
    opacity: 0.6,
    marginTop: 5,
  },
  promoCard: {
    backgroundColor: '#FFF',
    padding: 20,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#E5E4E2',
    borderRadius: 2,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  promoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    backgroundColor: 'transparent',
  },
  promoTitle: {
    fontSize: 16,
    color: '#001F3F',
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  discountBadge: {
    backgroundColor: 'rgba(197,160,33,0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#C5A021',
  },
  discountText: {
    color: '#C5A021',
    fontSize: 10,
    fontWeight: 'bold',
  },
  promoDescription: {
    fontSize: 13,
    color: '#444',
    lineHeight: 18,
  },
  promoExpiry: {
    fontSize: 9,
    color: '#AAA',
    marginTop: 10,
    textTransform: 'uppercase',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 15,
    borderBottomWidth: 0.5,
    borderBottomColor: '#D1D1D1',
    backgroundColor: 'transparent',
  },
  settingLabel: {
    fontSize: 12,
    color: '#001F3F',
  },
  settingValue: {
    fontSize: 12,
    color: '#C5A021',
    fontWeight: 'bold',
  },
});


import { useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BootstrapIcon } from '../../src/components/BootstrapIcon';
import { PlaceholderScreen } from '../../src/components/PlaceholderScreen';
import { Screen } from '../../src/components/Screen';
import { listMedications } from '../../src/features/medications/repository';
import { MedicationForm, MedicationRecord } from '../../src/features/medications/types';
import { useLanguage } from '../../src/i18n/LanguageProvider';
import { useAppTheme } from '../../src/theme/ThemeProvider';

function getMedicationIcon(form: MedicationForm) {
  if (form === 'tablet') {
    return 'tablet';
  }

  if (form === 'drops' || form === 'solution') {
    return 'drops';
  }

  if (form === 'injection') {
    return 'injection';
  }

  if (form === 'syrup' || form === 'powder') {
    return 'package';
  }

  return 'medications';
}

export default function MedicationsScreen() {
  const { colors, resolvedTheme } = useAppTheme();
  const { t } = useLanguage();
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [medications, setMedications] = useState<MedicationRecord[]>([]);

  async function loadMedications({ refreshing = false } = {}) {
    if (refreshing) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    try {
      setMedications(await listMedications());
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      loadMedications();
    }, []),
  );

  if (isLoading) {
    return (
      <Screen contentBackgroundColor={colors.surface} showHeader={false}>
        <View style={styles.loading}>
          <ActivityIndicator color={colors.primary} />
        </View>
        <StatusBar style={colors.statusBar} />
      </Screen>
    );
  }

  if (medications.length === 0) {
    return (
      <PlaceholderScreen
        iconName="medications"
        showHeader={false}
        subtitle={t('tabs', 'medicationsSubtitle')}
        title={t('routes', 'medications')}
      />
    );
  }

  return (
    <Screen contentBackgroundColor={colors.surface} showHeader={false}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            onRefresh={() => loadMedications({ refreshing: true })}
            refreshing={isRefreshing}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {medications.map((medication) => (
          <MedicationCard
            key={medication.id}
            medication={medication}
          />
        ))}
      </ScrollView>
      <StatusBar style={colors.statusBar} />
    </Screen>
  );
}

function MedicationCard({ medication }: { medication: MedicationRecord }) {
  const { colors, resolvedTheme } = useAppTheme();
  const { t } = useLanguage();
  const isDark = resolvedTheme === 'dark';
  const formLabel = t('medicationForm', medication.form);
  const quantityColor = medication.lowStockEnabled && medication.lowStockThreshold !== null && medication.currentQuantity <= medication.lowStockThreshold
    ? colors.warning
    : colors.mutedText;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surfaceMuted,
          borderColor: colors.border,
          shadowColor: isDark ? '#000000' : '#238A49',
        },
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: medication.appearanceColor }]}>
        <BootstrapIcon color={colors.primaryText} name={getMedicationIcon(medication.form)} size={28} />
      </View>

      <View style={styles.cardMain}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleGroup}>
            <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
              {medication.name}
            </Text>
            <Text style={[styles.meta, { color: colors.mutedText }]} numberOfLines={1}>
              {formLabel} · {medication.strengthValue} {medication.strengthUnit}
            </Text>
          </View>
          <View style={[styles.quantityPill, { backgroundColor: isDark ? 'rgba(244,245,242,0.06)' : colors.surface }]}>
            <Text style={[styles.quantity, { color: quantityColor }]}>
              {medication.currentQuantity} {medication.currentUnit}
            </Text>
          </View>
        </View>

        {medication.note ? (
          <Text style={[styles.note, { color: colors.mutedText }]} numberOfLines={2}>
            {medication.note}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 28,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 14,
    padding: 14,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.06,
    shadowRadius: 20,
  },
  cardHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
  },
  cardMain: {
    flex: 1,
    gap: 10,
    paddingRight: 2,
  },
  cardTitleGroup: {
    flex: 1,
    gap: 4,
  },
  content: {
    gap: 12,
    paddingBottom: 126,
    paddingHorizontal: 20,
    paddingTop: 22,
  },
  iconWrap: {
    alignItems: 'center',
    borderRadius: 22,
    height: 56,
    justifyContent: 'center',
    width: 56,
  },
  loading: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  meta: {
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
    lineHeight: 18,
  },
  name: {
    fontFamily: 'Inter_700Bold',
    fontSize: 18,
    letterSpacing: -0.45,
  },
  note: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    lineHeight: 18,
  },
  quantity: {
    fontFamily: 'Inter_700Bold',
    fontSize: 12,
  },
  quantityPill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
});

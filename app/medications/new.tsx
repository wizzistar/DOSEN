import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActionSheetIOS,
  Alert,
  Animated,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { AppButton } from '../../src/components/AppButton';
import { BootstrapIcon, BootstrapIconName } from '../../src/components/BootstrapIcon';
import { Screen } from '../../src/components/Screen';
import { saveMedication } from '../../src/features/medications/repository';
import { MedicationDraft, MedicationForm, MedicationRecord } from '../../src/features/medications/types';
import { useLanguage } from '../../src/i18n/LanguageProvider';
import { translations } from '../../src/i18n/translations';
import { getDesignScale } from '../../src/theme/layout';
import { useAppTheme } from '../../src/theme/ThemeProvider';

type MedicationFormOption = {
  icon: BootstrapIconName;
  image: ReturnType<typeof require>;
  labelKey: keyof typeof translations.en.medicationForm;
  unitKey: keyof typeof translations.en.medicationForm;
  value: MedicationForm;
};

const figmaWidth = 402;
const contentInset = 24;
const contentWidth = 402 - contentInset * 2;
const medicationTipStorageKey = 'dosen.medication.add.tip.hidden';

const formOptions: MedicationFormOption[] = [
  { icon: 'tablet', image: require('../../assets/figma/medication-forms/form-1.png'), labelKey: 'tablet', unitKey: 'tabletsUnit', value: 'tablet' },
  { icon: 'medications', image: require('../../assets/figma/medication-forms/form-2.png'), labelKey: 'capsule', unitKey: 'capsulesUnit', value: 'capsule' },
  { icon: 'medications', image: require('../../assets/figma/medication-forms/form-3.png'), labelKey: 'softCapsule', unitKey: 'capsulesUnit', value: 'softCapsule' },
  { icon: 'package', image: require('../../assets/figma/medication-forms/form-4.png'), labelKey: 'syrup', unitKey: 'otherUnit', value: 'syrup' },
  { icon: 'drops', image: require('../../assets/figma/medication-forms/form-5.png'), labelKey: 'drops', unitKey: 'dropsUnit', value: 'drops' },
  { icon: 'sparkle', image: require('../../assets/figma/medication-forms/form-6.png'), labelKey: 'spray', unitKey: 'otherUnit', value: 'spray' },
  { icon: 'sparkle', image: require('../../assets/figma/medication-forms/form-7.png'), labelKey: 'ointment', unitKey: 'otherUnit', value: 'ointment' },
  { icon: 'package', image: require('../../assets/figma/medication-forms/form-8.png'), labelKey: 'powder', unitKey: 'otherUnit', value: 'powder' },
  { icon: 'sparkle', image: require('../../assets/figma/medication-forms/form-9.png'), labelKey: 'inhaler', unitKey: 'otherUnit', value: 'inhaler' },
  { icon: 'injection', image: require('../../assets/figma/medication-forms/form-10.png'), labelKey: 'injection', unitKey: 'injectionsUnit', value: 'injection' },
  { icon: 'drops', image: require('../../assets/figma/medication-forms/form-11.png'), labelKey: 'solution', unitKey: 'otherUnit', value: 'solution' },
];

const dosageUnitKeys = ['dosageUnitMg', 'dosageUnitG', 'dosageUnitMcg', 'dosageUnitMl', 'dosageUnitIu'] as const;
const appearanceColors = [
  { fill: 'rgba(84,200,120,0.28)', value: '#54C878' },
  { fill: 'rgba(255,255,255,0.82)', value: '#FFFFFF' },
  { fill: 'rgba(238,238,238,0.82)', value: '#EDEDEC' },
  { fill: 'rgba(247,182,218,0.42)', value: '#F7B6DA' },
  { fill: 'rgba(235,170,208,0.38)', value: '#EBAAD0' },
  { fill: 'rgba(246,210,181,0.46)', value: '#F6D2B5' },
  { fill: 'rgba(232,196,160,0.42)', value: '#E8C4A0' },
  { fill: 'rgba(255,228,107,0.5)', value: '#FFE46B' },
  { fill: 'rgba(239,211,120,0.46)', value: '#EFD378' },
  { fill: 'rgba(158,223,255,0.46)', value: '#9EDFFF' },
  { fill: 'rgba(132,199,238,0.42)', value: '#84C7EE' },
  { fill: 'rgba(169,239,175,0.42)', value: '#A9EFAF' },
  { fill: 'rgba(151,220,167,0.4)', value: '#97DCA7' },
  { fill: 'rgba(185,196,255,0.38)', value: '#B9C4FF' },
  { fill: 'rgba(165,179,235,0.36)', value: '#A5B3EB' },
  { fill: 'rgba(212,186,255,0.36)', value: '#D4BAFF' },
  { fill: 'rgba(191,169,230,0.34)', value: '#BFA9E6' },
  { fill: 'rgba(255,164,164,0.38)', value: '#FFA4A4' },
  { fill: 'rgba(235,145,145,0.34)', value: '#EB9191' },
  { fill: 'rgba(255,191,128,0.4)', value: '#FFBF80' },
  { fill: 'rgba(236,172,111,0.36)', value: '#ECAC6F' },
  { fill: 'rgba(134,230,213,0.38)', value: '#86E6D5' },
  { fill: 'rgba(117,205,193,0.36)', value: '#75CDC1' },
  { fill: 'rgba(196,219,190,0.44)', value: '#C4DBBE' },
  { fill: 'rgba(211,214,187,0.44)', value: '#D3D6BB' },
  { fill: 'rgba(207,199,190,0.46)', value: '#CFC7BE' },
  { fill: 'rgba(199,199,199,0.48)', value: '#C9C9C9' },
  { fill: 'rgba(181,181,181,0.52)', value: '#B5B5B5' },
  { fill: 'rgba(116,120,116,0.26)', value: '#747874' },
  { fill: 'rgba(23,25,23,0.16)', value: '#171917' },
];

function getDefaultUnit(form: MedicationForm, t: ReturnType<typeof useLanguage>['t']) {
  const option = formOptions.find((item) => item.value === form) ?? formOptions[1];

  return t('medicationForm', option.unitKey);
}

function getDosageUnits(t: ReturnType<typeof useLanguage>['t']) {
  return dosageUnitKeys.map((unitKey) => t('medicationForm', unitKey));
}

function getDosageUnitNames(t: ReturnType<typeof useLanguage>['t']) {
  return {
    [t('medicationForm', 'dosageUnitMg')]: t('medicationForm', 'unitNameMg'),
    [t('medicationForm', 'dosageUnitG')]: t('medicationForm', 'unitNameG'),
    [t('medicationForm', 'dosageUnitMcg')]: t('medicationForm', 'unitNameMcg'),
    [t('medicationForm', 'dosageUnitMl')]: t('medicationForm', 'unitNameMl'),
    [t('medicationForm', 'dosageUnitIu')]: t('medicationForm', 'unitNameIu'),
  };
}

function getUnitHint(form: MedicationForm, t: ReturnType<typeof useLanguage>['t']) {
  const hintByForm: Record<MedicationForm, keyof typeof translations.en.medicationForm> = {
    capsule: 'unitHintCapsule',
    drops: 'unitHintDrops',
    inhaler: 'unitHintInhaler',
    injection: 'unitHintInjection',
    ointment: 'unitHintOintment',
    other: 'unitHintDefault',
    powder: 'unitHintPowder',
    softCapsule: 'unitHintCapsule',
    solution: 'unitHintSolution',
    spray: 'unitHintSpray',
    syrup: 'unitHintSyrup',
    tablet: 'unitHintTablet',
  };

  return t('medicationForm', hintByForm[form]);
}

function createInitialDraft(t: ReturnType<typeof useLanguage>['t']): MedicationDraft {
  const defaultUnit = getDefaultUnit('tablet', t);

  return {
    appearanceColor: '#54C878',
    currentQuantity: '',
    currentUnit: defaultUnit,
    form: 'tablet',
    lowStockEnabled: false,
    lowStockThreshold: '',
    name: '',
    note: '',
    packageQuantity: '',
    packageUnit: defaultUnit,
    strengthUnit: getDosageUnits(t)[0],
    strengthValue: '',
  };
}

function isPositiveNumber(value: string) {
  return Number.parseInt(value, 10) > 0;
}

export default function NewMedicationScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { colors, resolvedTheme } = useAppTheme();
  const { t } = useLanguage();
  const [draft, setDraft] = useState<MedicationDraft>(() => createInitialDraft(t));
  const [savedMedication, setSavedMedication] = useState<MedicationRecord | null>(null);
  const [step, setStep] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [isTipVisible, setIsTipVisible] = useState(false);
  const [isTipStateReady, setIsTipStateReady] = useState(false);
  const scale = getDesignScale(width);
  const stageWidth = figmaWidth * scale;
  const stageLeft = Math.max(0, (width - stageWidth) / 2);
  const scaledContentInset = contentInset * scale;
  const scaledContentWidth = contentWidth * scale;
  const isDark = resolvedTheme === 'dark';
  const pageBackground = isDark ? '#101211' : colors.headerNeutralBackground;
  const sheetBackground = isDark ? colors.surface : '#FFFFFF';
  const inputBackground = isDark ? 'rgba(244,245,242,0.06)' : '#FFFFFF';
  const inactiveStepColor = isDark ? 'rgba(244,245,242,0.16)' : 'rgba(23,25,23,0.1)';
  const stepLabels = useMemo(() => [0, 1, 2], []);

  useEffect(() => {
    let isMounted = true;

    AsyncStorage.getItem(medicationTipStorageKey)
      .then((storedValue) => {
        if (isMounted) {
          setIsTipVisible(storedValue !== 'hidden');
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsTipStateReady(true);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  function updateDraft(nextDraft: Partial<MedicationDraft>) {
    setDraft((currentDraft) => ({ ...currentDraft, ...nextDraft }));
  }

  function selectForm(form: MedicationForm) {
    if (draft.form === form) {
      return;
    }

    const nextUnit = getDefaultUnit(form, t);

    updateDraft({
      currentUnit: nextUnit,
      form,
      packageUnit: nextUnit,
    });
  }

  function validateStep() {
    if (step === 0) {
      if (!draft.name.trim()) {
        Alert.alert(t('medicationForm', 'validationName'));
        return false;
      }

      if (!draft.strengthValue.trim()) {
        Alert.alert(t('medicationForm', 'validationDosage'));
        return false;
      }
    }

    if (step === 1) {
      if (!isPositiveNumber(draft.packageQuantity)) {
        Alert.alert(t('medicationForm', 'validationPackage'));
        return false;
      }

      if (!isPositiveNumber(draft.currentQuantity)) {
        Alert.alert(t('medicationForm', 'validationCurrent'));
        return false;
      }

      if (draft.lowStockEnabled && !isPositiveNumber(draft.lowStockThreshold)) {
        Alert.alert(t('medicationForm', 'validationLowStock'));
        return false;
      }
    }

    return true;
  }

  async function handleContinue() {
    if (!validateStep()) {
      return;
    }

    if (step < 2) {
      setStep((currentStep) => currentStep + 1);
      return;
    }

    try {
      setIsSaving(true);
      const medication = await saveMedication(draft);
      setSavedMedication(medication);
    } catch (error) {
      Alert.alert(String(error));
    } finally {
      setIsSaving(false);
    }
  }

  function handleBackPress() {
    if (step > 0) {
      setStep((currentStep) => currentStep - 1);
      return;
    }

    router.back();
  }

  async function hideTip() {
    setIsTipVisible(false);
    await AsyncStorage.setItem(medicationTipStorageKey, 'hidden');
  }

  if (savedMedication) {
    return (
      <Screen
        includeTopSafeArea
        showHeader={false}
      >
        <ScrollView contentContainerStyle={styles.successContent} showsVerticalScrollIndicator={false}>
          <View style={styles.successHero}>
            <SuccessConfetti />
            <View style={[styles.checkCircle, { backgroundColor: colors.primaryLight }]}>
              <BootstrapIcon color={colors.primary} name="check" size={42} />
            </View>
            <Text style={[styles.successTitle, { color: colors.text }]}>{t('medicationForm', 'savedTitle')}</Text>
            <Text style={[styles.successSubtitle, { color: colors.mutedText }]}>
              {t('medicationForm', 'savedSubtitle')}
            </Text>
          </View>

          <MedicationSummaryCard medication={savedMedication} onEdit={() => setSavedMedication(null)} />
        </ScrollView>
        <View style={[styles.successFooter, { backgroundColor: colors.surface }]}>
          <AppButton
            label={t('medicationForm', 'savedCourse')}
            leftIcon="add"
            onPress={() => router.replace('/')}
            style={styles.fixedActionButton}
          />
          <AppButton
            label={t('medicationForm', 'savedDone')}
            onPress={() => router.back()}
            style={styles.fixedActionButton}
            tone="secondary"
          />
          <View style={[styles.successTip, { backgroundColor: colors.primaryLight }]}>
            <View style={[styles.successTipIcon, { backgroundColor: colors.primary }]}>
              <Text style={styles.successTipIconText}>i</Text>
            </View>
            <Text style={[styles.successTipText, { color: colors.mutedText }]}>{t('medicationForm', 'savedTip')}</Text>
          </View>
        </View>
      </Screen>
    );
  }

  return (
    <View style={[styles.addRoot, { backgroundColor: pageBackground }]}>
      <StatusBar style={colors.statusBar} />
      <SafeAreaView edges={['top', 'bottom']} style={styles.addSafeArea}>
        <View style={[styles.addStage, { marginLeft: stageLeft, width: stageWidth }]}>
          <View style={[styles.addHeader, { height: 39 * scale, marginTop: 16 * scale }]}>
            <Pressable
              accessibilityLabel={t('common', 'back')}
              accessibilityRole="button"
              hitSlop={12}
              onPress={handleBackPress}
              style={({ pressed }) => [
                styles.addBackButton,
                {
                  backgroundColor: isDark ? '#1B1E1B' : '#FFFFFF',
                  height: 39 * scale,
                  left: 23 * scale,
                  opacity: pressed ? 0.66 : 1,
                  width: 39 * scale,
                },
              ]}
            >
              <BootstrapIcon color={colors.text} name="back" size={17 * scale} />
            </Pressable>
            <Text
              numberOfLines={1}
              pointerEvents="none"
              style={[
                styles.addTitle,
                {
                  color: colors.text,
                  fontSize: 28 * scale,
                  lineHeight: 34 * scale,
                },
              ]}
            >
              {t('medicationForm', 'screenTitle')}
            </Text>
          </View>

          <View
            style={[
              styles.addProgressRow,
              {
                left: scaledContentInset,
                top: 81 * scale,
                width: 353 * scale,
              },
            ]}
          >
            {stepLabels.map((item) => (
              <View
                key={item}
                style={[
                  styles.addProgressTrack,
                  {
                    backgroundColor: item <= step ? colors.primary : inactiveStepColor,
                    height: 5 * scale,
                    width: (item === 0 ? 122 : 95) * scale,
                  },
                ]}
              />
            ))}
          </View>

          <View
            style={[
              styles.addSheetShadow,
              {
                backgroundColor: isDark ? 'rgba(255,255,255,0.035)' : 'rgba(255,255,255,0.42)',
                borderRadius: 32 * scale,
                height: 64 * scale,
                top: 109 * scale,
                width: stageWidth,
              },
            ]}
          />
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={[
              styles.addSheet,
              {
                backgroundColor: sheetBackground,
                borderRadius: 32 * scale,
                top: 119 * scale,
                width: stageWidth,
              },
            ]}
          >
            <ScrollView
              contentContainerStyle={[
                styles.addContent,
                {
                  paddingBottom: (isTipStateReady && isTipVisible ? 238 : 134) * scale,
                  paddingHorizontal: scaledContentInset,
                  paddingTop: 29 * scale,
                },
              ]}
              keyboardDismissMode="interactive"
              keyboardShouldPersistTaps="always"
              onScrollBeginDrag={Keyboard.dismiss}
              showsVerticalScrollIndicator={false}
            >
              {step === 0 ? (
                <BasicStep
                  draft={draft}
                  inputBackground={inputBackground}
                  onSelectForm={selectForm}
                  onUpdateDraft={updateDraft}
                  scale={scale}
                  width={scaledContentWidth}
                />
              ) : null}
              {step === 1 ? (
                <StockStep
                  draft={draft}
                  inputBackground={inputBackground}
                  onUpdateDraft={updateDraft}
                  scale={scale}
                />
              ) : null}
              {step === 2 ? <ReviewStep draft={draft} onEditStep={setStep} /> : null}
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </SafeAreaView>

      <LinearGradient
        colors={isDark ? ['rgba(26,26,26,0)', '#1A1A1A'] : ['rgba(255,255,255,0)', '#FFFFFF']}
        locations={[0, 0.39423]}
        pointerEvents="none"
        style={[styles.actionFooterFade, { height: 275 * scale }]}
      />
      <SafeAreaView edges={['bottom']} pointerEvents="box-none" style={styles.actionFooterSafeArea}>
        <View
          pointerEvents="box-none"
          style={[
            styles.actionFooterContent,
            {
              paddingHorizontal: 31 * scale,
              paddingBottom: 34 * scale,
            },
          ]}
        >
          {isTipStateReady && isTipVisible ? (
            <MedicationTipCard onClose={hideTip} scale={scale} />
          ) : null}
          <Pressable
            accessibilityRole="button"
            disabled={isSaving}
            onPress={handleContinue}
            style={({ pressed }) => [
              styles.primaryContinueButton,
              {
                borderRadius: 15 * scale,
                height: 57 * scale,
                opacity: isSaving ? 0.62 : pressed ? 0.86 : 1,
                shadowColor: colors.primary,
              },
            ]}
          >
            <Text
              style={[
                styles.primaryContinueText,
                {
                  fontSize: 18 * scale,
                  lineHeight: 22 * scale,
                },
              ]}
            >
              {isSaving
                ? t('medicationForm', 'saving')
                : step === 2
                  ? t('medicationForm', 'save')
                  : t('medicationForm', 'continue')}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

type StepProps = {
  draft: MedicationDraft;
  inputBackground: string;
  scale?: number;
  onUpdateDraft: (draft: Partial<MedicationDraft>) => void;
};

function BasicStep({
  draft,
  inputBackground,
  onSelectForm,
  onUpdateDraft,
  scale = 1,
  width,
}: StepProps & { onSelectForm: (form: MedicationForm) => void; width: number }) {
  const { colors } = useAppTheme();
  const { t } = useLanguage();
  const dosageUnits = getDosageUnits(t);
  const dosageUnitNames = getDosageUnitNames(t);

  return (
    <View style={styles.stepContent}>
      <FieldLabel label={t('medicationForm', 'name')} />
      <TextInput
        onChangeText={(name) => onUpdateDraft({ name })}
        onSubmitEditing={Keyboard.dismiss}
        placeholder={t('medicationForm', 'namePlaceholder')}
        placeholderTextColor={colors.mutedText}
        returnKeyType="done"
        style={[
          styles.input,
          {
            backgroundColor: inputBackground,
            borderColor: colors.border,
            color: colors.text,
            height: 49 * scale,
            width,
          },
        ]}
        value={draft.name}
      />
      <View style={{ height: 26 * scale }} />

      <FieldLabel label={t('medicationForm', 'form')} />
      <ScrollView
        contentContainerStyle={styles.formScrollContent}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.formScroll}
      >
        {formOptions.map((option) => (
          <FormTypeTile
            icon={option.icon}
            image={option.image}
            isSelected={draft.form === option.value}
            key={option.value}
            label={t('medicationForm', option.labelKey)}
            onPress={() => onSelectForm(option.value)}
            scale={scale}
          />
        ))}
      </ScrollView>

      <FieldLabel label={t('medicationForm', 'dosage')} />
      <View style={styles.inlineInputs}>
        <TextInput
          keyboardType="decimal-pad"
          onChangeText={(strengthValue) => onUpdateDraft({ strengthValue })}
          onSubmitEditing={Keyboard.dismiss}
          placeholder={t('medicationForm', 'dosagePlaceholder')}
          placeholderTextColor={colors.mutedText}
          returnKeyType="done"
          style={[
            styles.input,
            {
              backgroundColor: inputBackground,
              borderColor: colors.border,
              color: colors.text,
              height: 49 * scale,
              width: 217 * scale,
            },
          ]}
          value={draft.strengthValue}
        />
        <UnitSelect
          descriptions={dosageUnitNames}
          onSelect={(strengthUnit) => onUpdateDraft({ strengthUnit })}
          options={dosageUnits}
          scale={scale}
          selected={draft.strengthUnit}
        />
      </View>
      <View style={styles.inputHintsRow}>
        <Text
          style={[
            styles.fieldHint,
            {
              color: colors.mutedText,
              paddingLeft: 20 * scale,
              width: 217 * scale,
            },
          ]}
        >
          {getUnitHint(draft.form, t)}
        </Text>
      </View>

      <FieldLabel optional label={t('medicationForm', 'appearance')} />
      <ScrollView
        contentContainerStyle={styles.colorRow}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.colorScroll}
      >
        {appearanceColors.map((color) => {
          const isSelected = draft.appearanceColor === color.value;

          return (
            <Pressable
              accessibilityRole="button"
              key={color.value}
              onPress={() => onUpdateDraft({ appearanceColor: color.value })}
              style={({ pressed }) => [
                styles.colorDotButton,
                {
                  height: 35 * scale,
                  opacity: pressed ? 0.78 : 1,
                  width: 35 * scale,
                },
              ]}
            >
              <View
                style={[
                  styles.colorDot,
                  {
                    backgroundColor: color.fill,
                    borderColor: color.value === '#FFFFFF' ? colors.border : 'rgba(23,25,23,0.06)',
                    height: 35 * scale,
                    width: 35 * scale,
                  },
                ]}
              />
              {isSelected ? (
                <View style={[styles.colorSelectedMark, { right: -1 * scale, top: -6 * scale }]}>
                  <ColorSelectedIcon size={16 * scale} />
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </ScrollView>
      <Text style={[styles.appearanceHelp, { color: colors.mutedText }]}>{t('medicationForm', 'appearanceHint')}</Text>

      <FieldLabel optional label={t('medicationForm', 'note')} />
      <TextInput
        multiline
        onChangeText={(note) => onUpdateDraft({ note })}
        onSubmitEditing={Keyboard.dismiss}
        placeholder={t('medicationForm', 'notePlaceholder')}
        placeholderTextColor={colors.mutedText}
        returnKeyType="done"
        style={[
          styles.input,
          styles.noteInput,
          {
            backgroundColor: inputBackground,
            borderColor: colors.border,
            color: colors.text,
            width,
          },
        ]}
        value={draft.note}
      />
    </View>
  );
}

function StockStep({ draft, inputBackground, onUpdateDraft, scale = 1 }: StepProps) {
  const { colors, resolvedTheme } = useAppTheme();
  const { t } = useLanguage();

  return (
    <View style={styles.stepContent}>
      <QuantityField
        inputBackground={inputBackground}
        label={t('medicationForm', 'packageQuantity')}
        onChangeQuantity={(packageQuantity) => onUpdateDraft({ packageQuantity })}
        onChangeUnit={(packageUnit) => onUpdateDraft({ packageUnit })}
        quantity={draft.packageQuantity}
        unit={draft.packageUnit}
        scale={scale}
      />
      <QuantityField
        inputBackground={inputBackground}
        label={t('medicationForm', 'currentQuantity')}
        onChangeQuantity={(currentQuantity) => onUpdateDraft({ currentQuantity })}
        onChangeUnit={(currentUnit) => onUpdateDraft({ currentUnit })}
        quantity={draft.currentQuantity}
        unit={draft.currentUnit}
        scale={scale}
      />

      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: draft.lowStockEnabled }}
        onPress={() => onUpdateDraft({ lowStockEnabled: !draft.lowStockEnabled })}
        style={({ pressed }) => [
          styles.lowStockRow,
          {
            backgroundColor: resolvedTheme === 'dark' ? 'rgba(244,245,242,0.055)' : 'rgba(23,25,23,0.035)',
            opacity: pressed ? 0.78 : 1,
          },
        ]}
      >
        <View style={[styles.lowStockIcon, { backgroundColor: colors.primaryLight }]}>
          <BootstrapIcon color={colors.darkGreen} name="bell" size={21} />
        </View>
        <Text style={[styles.lowStockText, { color: colors.text }]}>{t('medicationForm', 'lowStock')}</Text>
        <View style={styles.switchWrap}>
          <Switch
            onValueChange={(lowStockEnabled) => onUpdateDraft({ lowStockEnabled })}
            thumbColor="#FFFFFF"
            trackColor={{ false: colors.border, true: colors.primary }}
            value={draft.lowStockEnabled}
          />
        </View>
      </Pressable>

      {draft.lowStockEnabled ? (
        <QuantityField
          inputBackground={inputBackground}
          label={t('medicationForm', 'lowStockThreshold')}
          onChangeQuantity={(lowStockThreshold) => onUpdateDraft({ lowStockThreshold })}
          onChangeUnit={() => undefined}
          quantity={draft.lowStockThreshold}
          unit={draft.currentUnit}
          scale={scale}
        />
      ) : null}
    </View>
  );
}

function ReviewStep({ draft, onEditStep }: { draft: MedicationDraft; onEditStep: (step: number) => void }) {
  const { colors } = useAppTheme();
  const { t } = useLanguage();
  const formOption = formOptions.find((option) => option.value === draft.form) ?? formOptions[1];

  return (
    <View style={styles.stepContent}>
      <View style={styles.reviewHeader}>
        <View style={[styles.medicationPreviewIcon, { backgroundColor: `${draft.appearanceColor}22` }]}>
          <BootstrapIcon color={draft.appearanceColor} name={formOption.icon} size={31} />
        </View>
        <View style={styles.reviewMedicationText}>
          <Text style={[styles.reviewMedicationName, { color: colors.text }]}>{draft.name}</Text>
          <Text style={[styles.reviewMedicationMeta, { color: colors.mutedText }]}>
            {t('medicationForm', formOption.labelKey)} · {draft.strengthValue} {draft.strengthUnit}
          </Text>
        </View>
        <Pressable onPress={() => onEditStep(0)} style={[styles.editButton, { backgroundColor: colors.primaryLight }]}>
          <Text style={[styles.editText, { color: colors.darkGreen }]}>{t('medicationForm', 'edit')}</Text>
        </Pressable>
      </View>
      <Text style={[styles.reviewDescription, { color: colors.mutedText }]}>{t('medicationForm', 'reviewDescription')}</Text>
      <SummaryRow icon="medications" label={t('medicationForm', 'form')} value={t('medicationForm', formOption.labelKey)} />
      <SummaryRow icon="sparkle" label={t('medicationForm', 'dosage')} value={`${draft.strengthValue} ${draft.strengthUnit}`} />
      <SummaryRow icon="package" label={t('medicationForm', 'packageQuantity')} value={`${draft.packageQuantity} ${draft.packageUnit}`} />
      <SummaryRow icon="package" label={t('medicationForm', 'currentQuantity')} value={`${draft.currentQuantity} ${draft.currentUnit}`} />
      <SummaryRow
        icon="settings"
        label={t('medicationForm', 'lowStock')}
        value={draft.lowStockEnabled ? `${draft.lowStockThreshold} ${draft.currentUnit}` : t('medicationForm', 'lowStockOff')}
      />
      {draft.note ? <SummaryRow icon="sparkle" label={t('medicationForm', 'note')} value={draft.note} /> : null}
    </View>
  );
}

function MedicationSummaryCard({ medication, onEdit }: { medication: MedicationRecord; onEdit: () => void }) {
  const { colors } = useAppTheme();
  const { t } = useLanguage();
  const formOption = formOptions.find((option) => option.value === medication.form) ?? formOptions[1];

  return (
    <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.reviewHeader}>
        <View style={[styles.medicationPreviewIcon, { backgroundColor: `${medication.appearanceColor}22` }]}>
          <BootstrapIcon color={medication.appearanceColor} name={formOption.icon} size={31} />
        </View>
        <View style={styles.reviewMedicationText}>
          <Text style={[styles.reviewMedicationName, { color: colors.text }]}>{medication.name}</Text>
          <Text style={[styles.reviewMedicationMeta, { color: colors.mutedText }]}>
            {t('medicationForm', formOption.labelKey)} · {medication.strengthValue} {medication.strengthUnit}
          </Text>
        </View>
        <Pressable onPress={onEdit} style={[styles.editButton, { backgroundColor: colors.primaryLight }]}>
          <Text style={[styles.editText, { color: colors.darkGreen }]}>{t('medicationForm', 'edit')}</Text>
        </Pressable>
      </View>
      <SummaryRow icon="medications" label={t('medicationForm', 'form')} value={t('medicationForm', formOption.labelKey)} />
      <SummaryRow icon="sparkle" label={t('medicationForm', 'dosage')} value={`${medication.strengthValue} ${medication.strengthUnit}`} />
      <SummaryRow icon="package" label={t('medicationForm', 'packageQuantity')} value={`${medication.packageQuantity} ${medication.packageUnit}`} />
      <SummaryRow icon="package" label={t('medicationForm', 'currentQuantity')} value={`${medication.currentQuantity} ${medication.currentUnit}`} />
      <SummaryRow
        icon="settings"
        label={t('medicationForm', 'lowStock')}
        value={
          medication.lowStockEnabled && medication.lowStockThreshold
            ? `${medication.lowStockThreshold} ${medication.currentUnit}`
            : t('medicationForm', 'lowStockOff')
        }
      />
      {medication.note ? <SummaryRow icon="sparkle" label={t('medicationForm', 'note')} value={medication.note} /> : null}
    </View>
  );
}

function SuccessConfetti() {
  const { colors } = useAppTheme();
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    progress.setValue(0);
    Animated.sequence([
      Animated.delay(120),
      Animated.spring(progress, {
        damping: 12,
        mass: 0.7,
        stiffness: 130,
        toValue: 1,
        useNativeDriver: false,
      }),
    ]).start();
  }, [progress]);

  function animatedStyle(x: number, y: number, rotate: string, scale = 1) {
    return {
      opacity: progress.interpolate({
        inputRange: [0, 0.2, 1],
        outputRange: [0, 1, 0.9],
      }),
      transform: [
        {
          translateX: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0, x],
          }),
        },
        {
          translateY: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0, y],
          }),
        },
        {
          rotate: progress.interpolate({
            inputRange: [0, 1],
            outputRange: ['0deg', rotate],
          }),
        },
        {
          scale: progress.interpolate({
            inputRange: [0, 0.35, 1],
            outputRange: [0.2, 1.12, scale],
          }),
        },
      ],
    };
  }

  return (
    <View pointerEvents="none" style={styles.confettiLayer}>
      <Animated.View style={[styles.confetti, styles.confettiCenter, { backgroundColor: colors.primary }, animatedStyle(-58, -36, '-24deg')]} />
      <Animated.View style={[styles.confetti, styles.confettiCenter, { backgroundColor: colors.primary }, animatedStyle(54, -40, '28deg')]} />
      <Animated.View style={[styles.confetti, styles.confettiCenter, { backgroundColor: colors.darkGreen }, animatedStyle(-78, 10, '42deg', 0.86)]} />
      <Animated.View style={[styles.confettiDot, styles.confettiCenter, { backgroundColor: colors.primary }, animatedStyle(76, 12, '-18deg', 0.95)]} />
      <Animated.View style={[styles.confettiDot, styles.confettiCenter, { backgroundColor: colors.darkGreen }, animatedStyle(-28, -60, '12deg', 0.9)]} />
      <Animated.View style={[styles.confettiArc, styles.confettiCenter, { borderColor: colors.primary }, animatedStyle(34, 56, '38deg', 0.92)]} />
    </View>
  );
}

function FieldLabel({ label, optional = false }: { label: string; optional?: boolean }) {
  const { colors } = useAppTheme();
  const { t } = useLanguage();
  const optionalLabel = optional ? ` (${t('medicationForm', 'optional')})` : '';

  return (
    <Text style={[styles.fieldLabel, { color: colors.text }]}>
      {label}
      {optional ? <Text style={[styles.optionalText, { color: colors.mutedText }]}>{optionalLabel}</Text> : null}
    </Text>
  );
}

function FormTypeTile({
  icon,
  image,
  isSelected,
  label,
  onPress,
  scale,
}: {
  icon: BootstrapIconName;
  image: ReturnType<typeof require>;
  isSelected: boolean;
  label: string;
  onPress: () => void;
  scale: number;
}) {
  const { colors, resolvedTheme } = useAppTheme();
  const isDark = resolvedTheme === 'dark';
  const tileBackground = isDark ? 'rgba(244,245,242,0.055)' : 'rgba(247,248,247,0.96)';
  const selectedTileBackground = isDark ? 'rgba(84,200,120,0.14)' : 'rgba(84,200,120,0.1)';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={isSelected ? { selected: true } : {}}
      onPress={isSelected ? undefined : onPress}
      style={styles.formOptionPressable}
    >
      <View
        style={[
          styles.formOption,
          {
            backgroundColor: isSelected ? selectedTileBackground : tileBackground,
            borderColor: isSelected ? colors.primary : 'rgba(255,255,255,0.22)',
            height: 100 * scale,
            shadowColor: isDark ? '#000000' : '#AEB8AE',
            width: 92 * scale,
          },
        ]}
      >
        <Image source={image} style={[styles.formImage, { height: 62 * scale, width: 62 * scale }]} />
        <Text
          numberOfLines={1}
          style={[
            styles.formOptionText,
            {
              color: isSelected ? colors.darkGreen : colors.mutedText,
              fontSize: 12 * scale,
              lineHeight: 15 * scale,
            },
          ]}
        >
          {label}
        </Text>
        {isSelected ? (
          <View
            style={[
              styles.formSelectedMark,
              {
                backgroundColor: '#FFFFFF',
                borderRadius: 999,
                right: 6 * scale,
                top: 8 * scale,
              },
            ]}
          >
            <BootstrapIcon color={colors.primary} name="checkCircleFill" size={16 * scale} />
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

function UnitSelect({
  descriptions,
  onSelect,
  options,
  scale = 1,
  selected,
}: {
  descriptions?: Record<string, string>;
  onSelect: (value: string) => void;
  options: string[];
  scale?: number;
  selected: string;
}) {
  const { colors, resolvedTheme } = useAppTheme();
  const { t } = useLanguage();
  const isDark = resolvedTheme === 'dark';

  function handlePress() {
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          cancelButtonIndex: options.length,
          options: [...options, t('addSheet', 'cancel')],
          title: t('medicationForm', 'dosageUnit'),
          userInterfaceStyle: isDark ? 'dark' : 'light',
        },
        (selectedIndex) => {
          if (selectedIndex < options.length) {
            onSelect(options[selectedIndex]);
          }
        },
      );
      return;
    }

    Alert.alert(
      t('medicationForm', 'dosageUnit'),
      undefined,
      options.map((option) => ({ onPress: () => onSelect(option), text: option })),
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={handlePress}
      unstable_pressDelay={0}
      style={({ pressed }) => [
        styles.unitSelect,
        {
          backgroundColor: isDark ? 'rgba(244,245,242,0.06)' : '#FFFFFF',
          borderColor: pressed ? colors.primary : colors.border,
          height: 49 * scale,
          opacity: pressed ? 0.82 : 1,
          width: 125 * scale,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        },
      ]}
    >
      <View style={styles.unitTextBlock}>
        <Text style={[styles.unitSelectText, { color: colors.text }]}>{selected}</Text>
        {descriptions?.[selected] ? (
          <Text numberOfLines={1} style={[styles.unitSelectDescription, { color: colors.mutedText }]}>
            {descriptions[selected]}
          </Text>
        ) : null}
      </View>
      <BootstrapIcon color={colors.mutedText} name="chevronDown" size={21} />
    </Pressable>
  );
}

function ColorSelectedIcon({ size }: { size: number }) {
  return (
    <Svg fill="none" height={size} viewBox="0 0 16 16" width={size}>
      <Path d="M13 8C13 10.7614 10.9853 13 8.5 13C6.01472 13 4 10.7614 4 8C4 5.23858 6.01472 3 8.5 3C10.9853 3 13 5.23858 13 8Z" fill="#FFFFFF" />
      <Path
        d="M16 8C16 10.1217 15.1571 12.1566 13.6569 13.6569C12.1566 15.1571 10.1217 16 8 16C5.87827 16 3.84344 15.1571 2.34315 13.6569C0.842855 12.1566 0 10.1217 0 8C0 5.87827 0.842855 3.84344 2.34315 2.34315C3.84344 0.842855 5.87827 0 8 0C10.1217 0 12.1566 0.842855 13.6569 2.34315C15.1571 3.84344 16 5.87827 16 8ZM12.03 4.97C11.9586 4.89882 11.8735 4.84277 11.7799 4.80522C11.6863 4.76766 11.5861 4.74936 11.4853 4.75141C11.3845 4.75347 11.2851 4.77583 11.1932 4.81717C11.1012 4.85851 11.0185 4.91797 10.95 4.992L7.477 9.417L5.384 7.323C5.24183 7.19052 5.05378 7.1184 4.85948 7.12183C4.66518 7.12525 4.47979 7.20397 4.34238 7.34138C4.20497 7.47879 4.12625 7.66418 4.12283 7.85848C4.1194 8.05278 4.19152 8.24083 4.324 8.383L6.97 11.03C7.04128 11.1012 7.12616 11.1572 7.21958 11.1949C7.313 11.2325 7.41305 11.2509 7.51375 11.2491C7.61444 11.2472 7.71374 11.2251 7.8057 11.184C7.89766 11.1429 7.9804 11.0837 8.049 11.01L12.041 6.02C12.1771 5.8785 12.2523 5.68928 12.2504 5.49296C12.2485 5.29664 12.1698 5.10888 12.031 4.97H12.03Z"
        fill="#14AE5C"
      />
    </Svg>
  );
}

function QuantityField({
  inputBackground,
  label,
  onChangeQuantity,
  onChangeUnit,
  quantity,
  scale = 1,
  unit,
}: {
  inputBackground: string;
  label: string;
  onChangeQuantity: (value: string) => void;
  onChangeUnit: (value: string) => void;
  quantity: string;
  scale?: number;
  unit: string;
}) {
  const { colors } = useAppTheme();
  const { t } = useLanguage();
  const unitOptions = formOptions.map((option) => t('medicationForm', option.unitKey));

  return (
    <View style={styles.quantityGroup}>
      <FieldLabel label={label} />
      <View style={styles.inlineInputs}>
        <TextInput
          keyboardType="number-pad"
          onChangeText={onChangeQuantity}
          onSubmitEditing={Keyboard.dismiss}
          placeholder="20"
          placeholderTextColor={colors.mutedText}
          returnKeyType="done"
          style={[
            styles.input,
            styles.flexInput,
            {
              backgroundColor: inputBackground,
              borderColor: colors.border,
              color: colors.text,
              minHeight: 54 * scale,
            },
          ]}
          value={quantity}
        />
        <UnitSelect onSelect={onChangeUnit} options={unitOptions} scale={scale} selected={unit} />
      </View>
    </View>
  );
}

function MedicationTipCard({ onClose, scale }: { onClose: () => void; scale: number }) {
  const { colors, resolvedTheme } = useAppTheme();
  const { t } = useLanguage();
  const isDark = resolvedTheme === 'dark';

  return (
    <View style={[styles.tipFrame, { height: 85 * scale, marginBottom: 12 * scale }]}>
      <View
        style={[
          styles.tipBackLayer,
          {
            backgroundColor: isDark ? 'rgba(255,255,255,0.045)' : 'rgba(255,255,255,0.53)',
            borderBottomRightRadius: 32 * scale,
            borderRadius: 15 * scale,
            height: 77 * scale,
            left: -6 * scale,
            top: 8 * scale,
          },
        ]}
      />
      <View
        style={[
          styles.tipFrontLayer,
          {
            backgroundColor: isDark ? 'rgba(84,200,120,0.12)' : 'rgba(20,174,92,0.09)',
            borderBottomRightRadius: 32 * scale,
            borderRadius: 15 * scale,
            height: 77 * scale,
          },
        ]}
      >
        <BootstrapIcon color={colors.darkGreen} name="infoCircle" size={21 * scale} />
        <View style={styles.tipTextBlock}>
          <Text
            style={[
              styles.tipTitle,
              {
                color: isDark ? colors.primaryLight : 'rgba(26,90,56,0.68)',
                fontSize: 14 * scale,
                lineHeight: 17 * scale,
              },
            ]}
          >
            {t('medicationForm', 'tipTitle')}
          </Text>
          <Text
            style={[
              styles.tipBody,
              {
                color: isDark ? colors.primaryLight : 'rgba(26,90,56,0.68)',
                fontSize: 12 * scale,
                lineHeight: 17 * scale,
              },
            ]}
          >
            {t('medicationForm', 'tipBody')}
          </Text>
        </View>
        <Pressable accessibilityRole="button" hitSlop={10} onPress={onClose} style={[styles.tipCloseButton, { right: 10 * scale, top: 9 * scale }]}>
          <BootstrapIcon color={isDark ? colors.primaryLight : 'rgba(26,90,56,0.68)'} name="x" size={21 * scale} />
        </Pressable>
      </View>
    </View>
  );
}

function SummaryRow({ icon, label, value }: { icon: BootstrapIconName; label: string; value: string }) {
  const { colors } = useAppTheme();

  return (
    <View style={[styles.summaryRow, { borderTopColor: colors.border }]}>
      <BootstrapIcon color={colors.text} name={icon} size={21} />
      <View style={styles.summaryText}>
        <Text style={[styles.summaryLabel, { color: colors.text }]}>{label}</Text>
        <Text style={[styles.summaryValue, { color: colors.mutedText }]}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  actionFooterContent: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  actionFooterFade: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  actionFooterSafeArea: {
    ...StyleSheet.absoluteFill,
  },
  addBackButton: {
    alignItems: 'center',
    borderRadius: 999,
    elevation: 4,
    justifyContent: 'center',
    position: 'absolute',
    top: 0,
    zIndex: 10,
  },
  addContent: {
    minHeight: '100%',
  },
  addHeader: {
    justifyContent: 'center',
    position: 'relative',
    width: '100%',
  },
  addProgressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    position: 'absolute',
  },
  addProgressTrack: {
    borderRadius: 999,
  },
  addRoot: {
    flex: 1,
  },
  addSafeArea: {
    flex: 1,
  },
  addSheet: {
    bottom: 0,
    left: 0,
    overflow: 'hidden',
    position: 'absolute',
  },
  addSheetShadow: {
    left: 0,
    position: 'absolute',
  },
  addStage: {
    flex: 1,
    position: 'relative',
  },
  addTitle: {
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.85,
    paddingHorizontal: 82,
    textAlign: 'center',
  },
  card: {
    borderRadius: 28,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 18,
    shadowColor: '#171917',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.05,
    shadowRadius: 24,
  },
  appearanceHelp: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 26,
    marginTop: -8,
  },
  checkCircle: {
    alignItems: 'center',
    borderRadius: 40,
    height: 80,
    justifyContent: 'center',
    marginBottom: 14,
    width: 80,
  },
  colorDot: {
    borderRadius: 999,
    borderWidth: 1,
    height: 35,
    width: 35,
  },
  colorDotButton: {
    position: 'relative',
  },
  colorRow: {
    flexDirection: 'row',
    gap: 9,
    paddingBottom: 10,
    paddingHorizontal: 25,
    paddingTop: 9,
  },
  colorScroll: {
    marginBottom: 10,
    marginHorizontal: -24,
    marginTop: 0,
    overflow: 'visible',
  },
  colorSelectedMark: {
    position: 'absolute',
  },
  confetti: {
    borderRadius: 4,
    height: 18,
    position: 'absolute',
    width: 5,
  },
  confettiArc: {
    borderRadius: 999,
    borderTopWidth: 3,
    height: 24,
    position: 'absolute',
    width: 24,
  },
  confettiDot: {
    borderRadius: 999,
    height: 7,
    position: 'absolute',
    width: 7,
  },
  confettiCenter: {
    left: '50%',
    top: 40,
  },
  confettiLayer: {
    height: 118,
    left: 0,
    overflow: 'visible',
    position: 'absolute',
    right: 0,
    top: 0,
  },
  content: {
    paddingBottom: 136,
    paddingHorizontal: 24,
    paddingTop: 14,
  },
  editButton: {
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  editText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 12,
  },
  fieldLabel: {
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
    letterSpacing: -0.25,
    lineHeight: 19,
    marginBottom: 10,
    marginTop: 0,
  },
  fieldHint: {
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
    lineHeight: 12,
  },
  flexInput: {
    flex: 1,
  },
  footer: {
    bottom: 0,
    flexDirection: 'row',
    gap: 12,
    left: 0,
    paddingBottom: 12,
    paddingHorizontal: 24,
    paddingTop: 8,
    position: 'absolute',
    right: 0,
  },
  footerButton: {
    flex: 1,
    minWidth: 0,
  },
  fixedActionButton: {
    marginTop: 0,
  },
  formGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 18,
  },
  formIconBubble: {
    alignItems: 'center',
    borderRadius: 22,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  formOption: {
    alignItems: 'center',
    borderRadius: 15,
    borderWidth: 1,
    height: 100,
    justifyContent: 'center',
    paddingBottom: 12,
    paddingHorizontal: 8,
    paddingTop: 4,
    position: 'relative',
    shadowOffset: { width: 0, height: 9 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
    width: 92,
  },
  formImage: {
    marginBottom: 7,
    resizeMode: 'contain',
  },
  formOptionPressable: {
    borderRadius: 15,
  },
  formOptionText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    lineHeight: 15,
    textAlign: 'center',
  },
  formSelectedMark: {
    position: 'absolute',
  },
  formScroll: {
    marginBottom: 28,
    marginHorizontal: -24,
  },
  formScrollContent: {
    gap: 11,
    paddingHorizontal: 24,
  },
  helpText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    lineHeight: 18,
  },
  inlineInputs: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    marginBottom: 5,
  },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    minHeight: 49,
    paddingHorizontal: 19,
  },
  inputHintsRow: {
    flexDirection: 'row',
    marginBottom: 23,
  },
  inputInShell: {
    borderWidth: 0,
    flex: 1,
    minHeight: 56,
    paddingHorizontal: 0,
  },
  inputShell: {
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    minHeight: 58,
    paddingHorizontal: 16,
  },
  keyboard: {
    flex: 1,
  },
  lowStockRow: {
    alignItems: 'center',
    borderRadius: 20,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 18,
    minHeight: 66,
    paddingHorizontal: 14,
  },
  lowStockIcon: {
    alignItems: 'center',
    borderRadius: 15,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  lowStockText: {
    flex: 1,
    fontFamily: 'Inter_700Bold',
    fontSize: 15,
    lineHeight: 20,
  },
  switchWrap: {
    alignItems: 'center',
    height: 42,
    justifyContent: 'center',
    marginTop: -1,
    width: 52,
  },
  medicationPreviewIcon: {
    alignItems: 'center',
    borderRadius: 18,
    height: 58,
    justifyContent: 'center',
    width: 58,
  },
  noteInput: {
    minHeight: 96,
    paddingTop: 16,
    textAlignVertical: 'top',
  },
  nameHelp: {
    marginBottom: 20,
    marginTop: 7,
  },
  optionalText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
  },
  primaryContinueButton: {
    alignItems: 'center',
    backgroundColor: '#14AE5C',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.31,
    shadowRadius: 9,
  },
  primaryContinueText: {
    color: '#FFFFFF',
    fontFamily: 'Inter_700Bold',
    textAlign: 'center',
  },
  progressRow: {
    flexDirection: 'row',
    gap: 10,
    width: 220,
  },
  progressTrack: {
    borderRadius: 999,
    flex: 1,
    height: 6,
  },
  quantityGroup: {
    marginBottom: 24,
  },
  reviewDescription: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 6,
  },
  reviewHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  reviewMedicationMeta: {
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
  },
  reviewMedicationName: {
    fontFamily: 'Inter_700Bold',
    fontSize: 18,
    letterSpacing: -0.35,
  },
  reviewMedicationText: {
    flex: 1,
    gap: 3,
  },
  selectPlaceholder: {
    flex: 1,
    fontFamily: 'Inter_500Medium',
    fontSize: 17,
  },
  stepContent: {
    minHeight: 420,
  },
  stepDot: {
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  stepItem: {
    alignItems: 'center',
    flex: 1,
    gap: 7,
  },
  stepLabel: {
    fontFamily: 'Inter_700Bold',
    fontSize: 12,
  },
  stepNumber: {
    fontFamily: 'Inter_700Bold',
    fontSize: 13,
  },
  stepper: {
    flexDirection: 'row',
    marginBottom: 18,
  },
  successContent: {
    paddingBottom: 270,
    paddingHorizontal: 18,
    paddingTop: 22,
  },
  successFooter: {
    bottom: 0,
    gap: 10,
    left: 0,
    paddingBottom: 12,
    paddingHorizontal: 18,
    paddingTop: 10,
    position: 'absolute',
    right: 0,
  },
  successHero: {
    alignItems: 'center',
    marginBottom: 20,
    position: 'relative',
  },
  successSubtitle: {
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    lineHeight: 20,
    maxWidth: 280,
    textAlign: 'center',
  },
  successTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: 23,
    letterSpacing: -0.45,
    marginBottom: 6,
  },
  successTip: {
    alignItems: 'flex-start',
    borderRadius: 18,
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 16,
  },
  successTipIcon: {
    alignItems: 'center',
    borderRadius: 13,
    height: 26,
    justifyContent: 'center',
    marginTop: 1,
    width: 26,
  },
  successTipIconText: {
    color: '#FFFFFF',
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
  },
  successTipText: {
    flex: 1,
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
    lineHeight: 18,
  },
  summaryCard: {
    borderRadius: 24,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 18,
    padding: 16,
  },
  summaryLabel: {
    fontFamily: 'Inter_700Bold',
    fontSize: 13,
  },
  summaryRow: {
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 13,
    minHeight: 58,
  },
  summaryText: {
    flex: 1,
    gap: 2,
  },
  summaryValue: {
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
    lineHeight: 18,
  },
  unitPicker: {
    borderRadius: 17,
    flexDirection: 'row',
    gap: 3,
    padding: 4,
  },
  unitSelect: {
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    height: 49,
    justifyContent: 'space-between',
    minWidth: 98,
    paddingHorizontal: 15,
  },
  unitSelectText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 14,
    lineHeight: 17,
  },
  unitSelectDescription: {
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
    lineHeight: 12,
    marginTop: 2,
  },
  unitTextBlock: {
    flex: 1,
  },
  tipBackLayer: {
    position: 'absolute',
    width: '100%',
  },
  tipBody: {
    fontFamily: 'Inter_500Medium',
  },
  tipCloseButton: {
    alignItems: 'center',
    height: 24,
    justifyContent: 'center',
    position: 'absolute',
    width: 24,
  },
  tipFrame: {
    position: 'relative',
    width: '100%',
  },
  tipFrontLayer: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 11,
    left: 0,
    paddingHorizontal: 17,
    paddingTop: 25,
    position: 'absolute',
    width: '100%',
  },
  tipTextBlock: {
    flex: 1,
    marginTop: -13,
    paddingRight: 18,
  },
  tipTitle: {
    fontFamily: 'Inter_700Bold',
    marginBottom: 2,
  },
  unitPill: {
    borderRadius: 13,
    minWidth: 44,
    paddingHorizontal: 10,
    paddingVertical: 12,
  },
  unitText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 12,
    textAlign: 'center',
  },
});

import { Keyboard, Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Text from 'react-native-ui-lib/text';

import { BootstrapIcon, BootstrapIconName } from './BootstrapIcon';
import { useAppTheme } from '../theme/ThemeProvider';

type AppButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  dismissKeyboardOnPress?: boolean;
  leftIcon?: BootstrapIconName;
  size?: 'default' | 'compact';
  style?: StyleProp<ViewStyle>;
  tone?: 'primary' | 'secondary' | 'warning' | 'danger';
};

export function AppButton({
  label,
  onPress,
  disabled,
  dismissKeyboardOnPress = true,
  leftIcon,
  size = 'default',
  style,
  tone = 'primary',
}: AppButtonProps) {
  const { colors } = useAppTheme();
  const isPrimary = tone === 'primary';
  const isDanger = tone === 'danger';
  const isWarning = tone === 'warning';
  const backgroundColor = isPrimary
    ? colors.primary
    : isDanger
    ? colors.danger
    : isWarning
      ? colors.warning
      : colors.surfaceSoft;
  const textColor = isPrimary || isDanger || isWarning ? colors.primaryText : colors.darkGreen;

  function handlePress() {
    if (dismissKeyboardOnPress) {
      Keyboard.dismiss();
    }

    onPress();
  }

  return (
    <Pressable
      disabled={disabled}
      onPress={handlePress}
      style={({ pressed }) => [
        styles.button,
        size === 'compact' && styles.compactButton,
        {
          backgroundColor,
          borderColor: isDanger || isWarning ? backgroundColor : colors.border,
          borderWidth: isPrimary || isDanger || isWarning ? 0 : 1,
        },
        style,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <View style={styles.fill}>
        {leftIcon ? <BootstrapIcon color={textColor} name={leftIcon} size={22} /> : null}
        <Text text70M style={[styles.label, { color: textColor }]}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 17,
    height: 56,
    overflow: 'hidden',
    marginTop: 12,
    minWidth: 180,
    shadowColor: '#54C878',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 18,
  },
  compactButton: {
    height: 42,
    marginTop: 0,
    minWidth: 112,
  },
  disabled: {
    opacity: 0.58,
  },
  fill: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  label: {
    fontFamily: 'Inter_600SemiBold',
  },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.985 }],
  },
});

import { Alert, Linking, Platform } from 'react-native';

import { translate } from '../../i18n/LanguageProvider';

export type LiveActivityAction = 'start' | 'update' | 'end';

export async function runLiveActivityAction(action: LiveActivityAction) {
  if (Platform.OS !== 'ios') {
    Alert.alert(translate('liveActivity', 'iosOnlyTitle'), translate('liveActivity', 'iosOnlyMessage'));
    return;
  }

  const text = action === 'update'
    ? `${translate('liveActivity', 'updatedText')}: ${new Date().toLocaleTimeString()}`
    : undefined;
  const query = text ? `?text=${encodeURIComponent(text)}` : '';

  await Linking.openURL(`medial-live-activity://${action}${query}`);

  const messageByAction = {
    start: translate('liveActivity', 'start'),
    update: translate('liveActivity', 'update'),
    end: translate('liveActivity', 'end'),
  };

  Alert.alert(translate('liveActivity', 'doneTitle'), messageByAction[action]);
}

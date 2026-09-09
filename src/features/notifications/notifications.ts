import * as Notifications from 'expo-notifications';
import { Alert } from 'react-native';

import { translate } from '../../i18n/LanguageProvider';

export const TEST_PUSH_CATEGORY_ID = 'TEST_PUSH_ACTIONS';
export const TEST_PUSH_CONFIRM_ACTION_ID = 'TEST_PUSH_CONFIRM';
export const TEST_PUSH_LATER_ACTION_ID = 'TEST_PUSH_LATER';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export function configureNotificationActions() {
  Notifications.setNotificationCategoryAsync(TEST_PUSH_CATEGORY_ID, [
    {
      identifier: TEST_PUSH_CONFIRM_ACTION_ID,
      buttonTitle: translate('notifications', 'actionDone'),
      options: {
        opensAppToForeground: false,
      },
    },
    {
      identifier: TEST_PUSH_LATER_ACTION_ID,
      buttonTitle: translate('notifications', 'actionLater'),
      options: {
        opensAppToForeground: false,
      },
    },
  ]);

  const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
    const { actionIdentifier } = response;

    if (actionIdentifier === TEST_PUSH_CONFIRM_ACTION_ID) {
      Alert.alert(translate('notifications', 'responseTitle'), translate('notifications', 'responseDone'));
    }

    if (actionIdentifier === TEST_PUSH_LATER_ACTION_ID) {
      Alert.alert(translate('notifications', 'responseTitle'), translate('notifications', 'responseLater'));
    }
  });

  return () => subscription.remove();
}

export async function sendTestNotification() {
  const permissions = await Notifications.getPermissionsAsync();
  const finalPermissions = permissions.granted
    ? permissions
    : await Notifications.requestPermissionsAsync();

  if (!finalPermissions.granted) {
    Alert.alert(translate('notifications', 'noAccessTitle'), translate('notifications', 'noAccessMessage'));
    return;
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: translate('notifications', 'testTitle'),
      body: translate('notifications', 'testBody'),
      categoryIdentifier: TEST_PUSH_CATEGORY_ID,
      sound: 'default',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 1,
    },
  });
}

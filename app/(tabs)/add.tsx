import { PlaceholderScreen } from '../../src/components/PlaceholderScreen';
import { useLanguage } from '../../src/i18n/LanguageProvider';

export default function AddScreen() {
  const { t } = useLanguage();

  return (
    <PlaceholderScreen
      iconName="add"
      showHeader={false}
      title={t('routes', 'add')}
    />
  );
}

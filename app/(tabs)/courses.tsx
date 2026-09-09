import { PlaceholderScreen } from '../../src/components/PlaceholderScreen';
import { useLanguage } from '../../src/i18n/LanguageProvider';

export default function CoursesScreen() {
  const { t } = useLanguage();

  return (
    <PlaceholderScreen
      iconName="courses"
      showHeader={false}
      subtitle={t('tabs', 'coursesSubtitle')}
      title={t('routes', 'courses')}
    />
  );
}

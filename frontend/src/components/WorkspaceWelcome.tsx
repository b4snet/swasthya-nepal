import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, MapPin } from 'lucide-react';
import { useTenant } from '../context/TenantContext';
import { useI18n } from '../i18n/I18nProvider';
import { useAccess } from '../auth/useAccess';
import { MODULES, filterModulesByRole } from '../navigation/modules';
import { preferredModules } from '../navigation/rolePriorities';
import { BrandLandscape } from './BrandLandscape';
import './workspace-welcome.css';

export function WorkspaceWelcome() {
  const { hasRole, roles, selectedFacilityName } = useTenant();
  const { t, locale } = useI18n();
  const { getDisplayName } = useAccess();
  const modules = preferredModules(filterModulesByRole(MODULES, hasRole), roles).slice(0, 4);
  const date = new Intl.DateTimeFormat(locale === 'ne' ? 'ne-NP' : 'en-GB', {
    weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Asia/Kathmandu',
  }).format(new Date());
  return (
    <>
      <section className="workspace-welcome" aria-labelledby="workspace-welcome-title">
        <BrandLandscape className="workspace-welcome__art" />
        <div className="workspace-welcome__content">
          <span className="workspace-welcome__eyebrow"><span /> {t('workspace.overview')}</span>
          <h1 id="workspace-welcome-title">{t('workspace.welcome')}, {getDisplayName()}</h1>
          <p>{t('workspace.intro')}</p>
          <div className="workspace-welcome__meta">
            <span><CalendarDays size={15} />{date}</span>
            {selectedFacilityName && <span><MapPin size={15} />{selectedFacilityName}</span>}
          </div>
        </div>
      </section>
      {modules.length > 0 && (
        <section className="workspace-launch" aria-labelledby="workspace-launch-title">
          <div className="workspace-launch__heading">
            <div>
              <span className="workspace-launch__eyebrow">{t('workspace.personal')}</span>
              <h2 id="workspace-launch-title">{t('workspace.title')}</h2>
            </div>
          </div>
          <div className="workspace-launch__grid">
            {modules.map((m, i) => (
              <Link key={m.key} to={m.defaultTo} className={`workspace-tile workspace-tile--${i % 4}`}>
                <span className="workspace-tile__icon"><m.Icon size={22} strokeWidth={1.7} /></span>
                <ArrowUpRight className="workspace-tile__arrow" size={17} aria-hidden="true" />
                <strong>{t(m.labelKey)}</strong>
                <span className="workspace-tile__detail">
                  {m.children.length ? m.children.slice(0, 2).map((c) => t(c.labelKey)).join(' · ') : t('workspace.open')}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

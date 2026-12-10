import { ArrowRight, SignIn, UserPlus } from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '@/lib/routes';

export function PublicNav() {
  const { t } = useTranslation();

  return (
    <div className="pr-public-nav">
      <Link to="/" className="pr-wordmark" aria-label={t('brand.name') + ', início'}>
        <span className="pr-wordmark__seal">P</span>
        <span className="pr-wordmark__name">PRIVELY</span>
      </Link>

      <nav className="pr-public-nav__menu" aria-label={t('nav.home')}>
        <Link to="/#experience">{t('nav.experience')}</Link>
        <Link to="/#discretion">{t('nav.discretion')}</Link>
        <Link to={ROUTES.BECOME_CREATOR}>{t('nav.creator')}</Link>
      </nav>

      <div className="pr-public-nav__actions">
        <Link to={ROUTES.LOGIN} className="pr-public-nav__login"><SignIn size={17} weight="duotone" />{t('nav.enter')}</Link>
        <Link to="/idade?role=creator" className="pr-public-nav__creator"><UserPlus size={17} weight="duotone" /><span>{t('nav.creator')}</span><ArrowRight size={15} /></Link>
      </div>
    </div>
  );
}

export default PublicNav;

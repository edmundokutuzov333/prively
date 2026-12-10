import {
  ArrowDown,
  ArrowRight,
  ChatsCircle,
  EyeSlash,
  Fingerprint,
  Keyhole,
  LockKey,
  ShieldCheck,
  Sparkle,
  Wallet,
} from '@phosphor-icons/react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Cordao } from '@/design/Cordao';
import { PrivateRoomThreshold } from '@/design/PrivateRoomThreshold';
import { supportedLanguages } from '@/lib/i18n';
import { homeCopy } from '@/content/homeCopy';
import { persistAgeVerification, readAgeVerification } from '@/lib/ageGate';

const pillarIcons = [Sparkle, ChatsCircle, Wallet] as const;
const pillarLabels = ['CONTENT', 'CONNECTION', 'CONTROL'] as const;
type RoomIndex = 0 | 1 | 2;
const linkButtonBase = 'pr-action';
const primaryLinkButton = linkButtonBase + ' pr-action--primary';
const outlineLinkButton = linkButtonBase + ' pr-action--quiet';

/**
 * Reveals an editorial section on entry to the viewport while respecting the
 * operating-system reduced-motion preference.
 */
function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: reduced ? 0 : 0.72, delay: reduced ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Public Prively landing experience, including the first-visit age threshold.
 * All account entry links continue through the platform's existing age and auth routes.
 */
export function HomePage() {
  const { t, i18n } = useTranslation();
  const [ageVerified, setAgeVerified] = useState(readAgeVerification);
  const [curtainOpen, setCurtainOpen] = useState(false);
  const [activeRoom, setActiveRoom] = useState<RoomIndex>(0);
  const reducedMotion = useReducedMotion();
  const language = supportedLanguages.includes(i18n.language as (typeof supportedLanguages)[number]) ? i18n.language : 'pt-MZ';
  const copy = homeCopy[language as keyof typeof homeCopy] ?? homeCopy['pt-MZ'];
  const [headlineFirst, headlineSecond] = copy.heroTitle.split('\n');

  useEffect(() => {
    document.title = ageVerified ? 'Prively | O teu Privê digital.' : 'Prively · ' + t('ageGate.title');
  }, [ageVerified, t]);


  if (!ageVerified) {
    return <PrivateRoomThreshold onConfirm={() => { persistAgeVerification(); window.scrollTo(0, 0); setAgeVerified(true); }} />;
  }

  const activePillar = copy.pillars[activeRoom];
  const ActivePillarIcon = pillarIcons[activeRoom];

  return (
    <div className="pr-room-home">
      <div>
        <section className="pr-hero" aria-labelledby="pr-home-title">
          <div className="pr-hero__inner">
            <div className="pr-hero__copy">
              <motion.p className="pr-hero__eyebrow" initial={false} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7 }}>
                {copy.heroEyebrow}
              </motion.p>
              <motion.h1 id="pr-home-title" initial={false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.08 }}>
                {headlineFirst}<br /><em>{headlineSecond}</em>
              </motion.h1>
              <motion.p className="pr-hero__body" initial={false} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.22 }}>
                {copy.heroBody}
              </motion.p>
              <motion.div className="pr-hero__actions" initial={false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.32 }}>
                <Link to="/idade?role=client" className={primaryLinkButton}>
                  <Keyhole size={18} weight="duotone" />{t('hero.clientAction')}<ArrowRight size={17} weight="bold" />
                </Link>
                <Link to="/idade?role=creator" className={outlineLinkButton}>
                  <Sparkle size={18} weight="duotone" />{t('hero.creatorAction')}
                </Link>
              </motion.div>
              <div className="pr-hero__index" aria-label={copy.heroEyebrow}>
                <span><strong>01</strong> {t('nav.enter')}</span>
                <span><strong>02</strong> {t('nav.creator')}</span>
                <span><strong>03</strong> {copy.publicNote}</span>
              </div>
            </div>

            <div className="pr-hero__visual">
              <motion.div className={'pr-hero__stage' + (curtainOpen ? ' is-open' : '')} initial={false} animate={{ opacity: 1, rotateY: 0 }} transition={{ duration: 0.9, delay: 0.12 }}>
                <div className="pr-hero__stage-top"><span>PRIVELY / 001</span><span>THE PRIVATE ROOM</span></div>
                <div className="pr-hero__portal">
                  <span className="pr-hero__portal-word">PRIVÊ</span>
                  <span className="pr-hero__portal-sub">YOUR PRIVATE SPACE</span>
                  <span className="pr-hero__velvet pr-hero__velvet--left" />
                  <span className="pr-hero__velvet pr-hero__velvet--right" />
                </div>
                <span className="pr-hero__seal"><Fingerprint size={16} weight="duotone" />{copy.legalIdentityNote}</span>
                <button
                  type="button"
                  className="pr-hero__door-toggle"
                  data-testid="curtain-toggle"
                  aria-label={curtainOpen ? copy.heroClose : copy.heroExplore}
                  aria-expanded={curtainOpen}
                  title={curtainOpen ? copy.heroClose : copy.heroExplore}
                  onClick={() => setCurtainOpen((open) => !open)}
                >
                  <ArrowRight size={20} weight="bold" />
                </button>
              </motion.div>
              <span className="pr-hero__visual-note">DISCRETION IS A DESIGN DECISION</span>
            </div>
          </div>
          <a className="pr-hero__scroll" href="#experience"><span>{copy.tourEyebrow}</span><ArrowDown size={15} /></a>
        </section>

        <div className="pr-marquee" aria-hidden="true">
          <div className="pr-marquee__track"><span>{copy.marqueeText}</span><span>{copy.marqueeText}</span><span>{copy.marqueeText}</span><span>{copy.marqueeText}</span></div>
        </div>

        <section id="experience" className="pr-section" aria-labelledby="pr-tour-title">
          <Reveal className="pr-section__heading">
            <p className="pr-section__eyebrow"><b>01</b>{copy.tourEyebrow}</p>
            <h2 id="pr-tour-title">{copy.tourTitle}</h2>
            <p className="pr-section__intro">{copy.tourBody}</p>
          </Reveal>

          <div className="pr-room-tour" data-testid="room-tour">
            <div className="pr-room-tour__tabs" role="group" aria-label={copy.tourEyebrow}>
              {copy.pillars.map((pillar, index) => {
                const Icon = pillarIcons[index];

  return (
                  <button
                    key={pillar.title}
                    type="button"
                    className="pr-room-tour__tab"
                    aria-pressed={activeRoom === index}
                    onClick={() => setActiveRoom(index as RoomIndex)}
                  >
                    <span className="pr-room-tour__number">0{index + 1}</span>
                    <span className="pr-room-tour__tab-copy"><strong>{pillar.title}</strong><small>{pillarLabels[index]}</small></span>
                    <Icon size={21} weight="duotone" />
                  </button>
                );
              })}
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeRoom}
                className="pr-room-tour__panel"
                role="region"
                aria-live="polite"
                aria-label={activePillar.title}
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: reducedMotion ? 0 : 0.28 }}
              >
                <div className="pr-room-tour__panel-copy">
                  <span className="pr-room-tour__panel-kicker">0{activeRoom + 1} / {pillarLabels[activeRoom]}</span>
                  <h3>{activePillar.title}</h3>
                  <p>{activePillar.body}</p>
                </div>
                <div className={'pr-room-tour__artifact pr-room-tour__artifact--' + (activeRoom === 1 ? 'network' : activeRoom === 2 ? 'wallet' : 'content')} aria-hidden="true">
                  <ActivePillarIcon />
                  <span className="pr-room-tour__artifact-label">{pillarLabels[activeRoom]}</span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        <section id="creators" className="pr-section pr-audiences" aria-labelledby="pr-audiences-title">
          <Reveal className="pr-section__heading">
            <p className="pr-section__eyebrow"><b>02</b>{copy.audiencesEyebrow}</p>
            <h2 id="pr-audiences-title">{copy.audiencesTitle}</h2>
            <p className="pr-section__intro">{copy.audiencesBody}</p>
          </Reveal>
          <div className="pr-audience-grid">
            <Reveal>
              <article className="pr-audience">
                <span className="pr-audience__index">01 / CLIENTES</span>
                <div>
                  <h3>{copy.clientIntroTitle}</h3>
                  <p>{copy.clientIntroBody}</p>
                  <Link to="/idade?role=client" className="pr-audience__link">{t('hero.clientAction')}<ArrowRight size={17} /></Link>
                </div>
              </article>
            </Reveal>
            <Reveal delay={0.12}>
              <article className="pr-audience">
                <span className="pr-audience__index">02 / CRIADORAS</span>
                <div>
                  <h3>{copy.creatorIntroTitle}</h3>
                  <p>{copy.creatorIntroBody}</p>
                  <Link to="/idade?role=creator" className="pr-audience__link">{t('hero.creatorAction')}<ArrowRight size={17} /></Link>
                </div>
              </article>
            </Reveal>
          </div>
        </section>

        <section id="discretion" className="pr-section pr-discretion" aria-labelledby="pr-discretion-title">
          <Reveal>

     <p className="pr-section__eyebrow"><EyeSlash size={16} weight="duotone" />{copy.privacyEyebrow}</p>
            <h2 id="pr-discretion-title">{copy.privacyTitle}</h2>
            <p className="pr-section__intro">{copy.privacyBody}</p>
            <div className="pr-discretion__tags">
              {copy.privacyTags.map((tag) => <span key={tag} className="pr-discretion__tag">{tag}</span>)}
            </div>
          </Reveal>
          <Reveal delay={0.14}>
            <div className="pr-identity-map" aria-label={copy.identityBridge}>
              <div className="pr-identity-map__side">
                <small>{copy.identitySocialLabel}</small>
                <strong>{copy.identitySocialTitle}</strong>
                <span>{copy.identitySocialBody}</span>
              </div>
              <div className="pr-identity-map__divider"><Fingerprint size={28} weight="duotone" /></div>
              <div className="pr-identity-map__side">
                <small>{copy.identityLegalLabel}</small>
                <strong>{copy.identityLegalTitle}</strong>
                <span>{copy.identityLegalBody}</span>
              </div>
              <div className="pr-identity-map__caption">{copy.identityBridge}</div>
            </div>
          </Reveal>
        </section>

        <section className="pr-section pr-trust" aria-labelledby="pr-trust-title">
          <Reveal>
            <p className="pr-section__eyebrow"><ShieldCheck size={16} weight="duotone" />{copy.safetyEyebrow}</p>
            <h2 id="pr-trust-title">{copy.safetyTitle}</h2>
            <div className="pr-trust__note">{copy.socialNote}</div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="pr-trust__list">
              {copy.safetyItems.map((item, index) => (
                <div className="pr-trust__step" key={item}>
                  <span>0{index + 1}</span>
                  <div><h3>{item}</h3><p>{copy.journey[index]?.body}</p></div>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        <section className="pr-section pr-final" aria-labelledby="pr-final-title">
          <Reveal className="pr-final__inner">
            <div>
              <p className="pr-section__eyebrow"><LockKey size={16} weight="duotone" />{copy.finalEyebrow}</p>
              <h2 id="pr-final-title">{copy.finalTitle}</h2>
              <p className="pr-section__intro">{copy.finalBody}</p>
            </div>
            <div className="pr-final__actions">
              <Link to="/idade?role=client" className={primaryLinkButton}><Keyhole size={18} />{t('hero.clientAction')}<ArrowRight size={17} /></Link>
              <Link to="/idade?role=creator" className={outlineLinkButton}><Sparkle size={18} />{t('hero.creatorAction')}</Link>
            </div>
          </Reveal>
          <Cordao className="mt-12 opacity-50" />
        </section>
      </div>

      <footer className="pr-footer">
        <div>
          <Link to="/" className="pr-wordmark"><span className="pr-wordmark__seal">P</span><span className="pr-wordmark__name">PRIVELY</span></Link>
          <p className="mt-3 max-w-md text-xs leading-5 text-bone-300">{copy.footerLine}</p>
        </div>
        <nav className="pr-footer__links" aria-label={t('nav.home')}>

          <Link to="/legal/termos">{copy.footerTerms}</Link>
          <Link to="/legal/privacidade">{copy.footerPrivacy}</Link>
          <Link to="/legal/conteudo-proibido">{copy.footerRules}</Link>
        </nav>
        <span>18+ / MOZAMBIQUE</span>
      </footer>
    </div>
  );
}

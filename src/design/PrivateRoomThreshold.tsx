import { ArrowRight, Fingerprint, Keyhole } from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'motion/react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './private-room.css';

type PrivateRoomThresholdProps = { onConfirm: () => void };

/**
 * Route-level adult-access threshold shared by the public landing page and
 * account-entry routes. The confirmation callback owns persistence and routing.
 */
export function PrivateRoomThreshold({ onConfirm }: PrivateRoomThresholdProps) {
  const { t } = useTranslation();
  const reduced = useReducedMotion();

  return (
    <motion.section
      className="pr-threshold"
      data-testid="age-gate"
      role="region"
      aria-labelledby="pr-threshold-title"
      aria-describedby="pr-threshold-description"
      initial={false}
      animate={{ opacity: 1 }}
      transition={{ duration: reduced ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="pr-threshold__grain" aria-hidden="true" />
      <div className="pr-threshold__topline">
        <span className="pr-threshold__threshold-label">THE PRIVATE ROOM / ENTRANCE</span>
        <span className="pr-threshold__edition">PRIVATE ACCESS <i /> 18+</span>
      </div>

      <div className="pr-threshold__layout">
        <div className="pr-threshold__copy">
          <motion.p className="pr-eyebrow" initial={reduced ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduced ? 0 : 0.12 }}>
            <span className="pr-eyebrow__rule" />{t('ageGate.eyebrow')}
          </motion.p>
          <motion.h1 id="pr-threshold-title" initial={reduced ? false : { opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduced ? 0 : 0.2, duration: reduced ? 0 : 0.7 }}>
            {t('ageGate.title')}
          </motion.h1>
          <motion.p id="pr-threshold-description" className="pr-threshold__description" initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: reduced ? 0 : 0.42 }}>
            {t('ageGate.body')}
          </motion.p>

          <div className="pr-threshold__actions">
            <button type="button" data-testid="age-gate-confirm" className="pr-action pr-action--primary" onClick={onConfirm}>
              <Keyhole size={18} weight="duotone" />
              <span>{t('ageGate.confirm')}</span>
              <ArrowRight size={18} weight="bold" />
            </button>
            <Link to="/legal/privacidade" className="pr-action pr-action--quiet">{t('ageGate.leave')}</Link>
          </div>
          <p className="pr-threshold__policy">{t('ageGate.policy')}</p>
          <div className="pr-threshold__assurance">
            <Fingerprint size={17} weight="duotone" />
            <span>{t('brand.discreet')}</span>
          </div>
        </div>

        <div className="pr-threshold__scene" aria-hidden="true">
          <div className="pr-threshold__scene-meta"><span>PRIVELY / 001</span><span>THE PRIVATE ROOM</span></div>
          <div className="pr-threshold__architecture">
            <div className="pr-threshold__arch-glow" />
            <div className="pr-threshold__door">
              <div className="pr-threshold__door-light" />
              <div className="pr-threshold__door-mark">P</div>
              <div className="pr-threshold__curtain pr-threshold__curtain--left" />
              <div className="pr-threshold__curtain pr-threshold__curtain--right" />
              <div className="pr-threshold__door-handle" />
            </div>
            <div className="pr-threshold__floor" />
          </div>
          <div className="pr-threshold__scene-caption"><span>01</span><span>A PRIVATE SPACE, BY DESIGN</span><span>18+</span></div>
        </div>
      </div>

      <div className="pr-threshold__footline"><span>PRIVELY</span><span>DISCRETION IS A DESIGN DECISION</span><span>MOZAMBIQUE</span></div>
    </motion.section>
  );
}

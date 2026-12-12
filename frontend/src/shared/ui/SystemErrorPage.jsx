import { Link, useInRouterContext } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CircleAlert,
  Clock,
  FileWarning,
  Home,
  LockKeyhole,
  LogIn,
  RefreshCcw,
  SearchX,
  ServerCrash,
  ShieldAlert,
  TimerReset,
  WifiOff,
} from 'lucide-react';

import { getSystemErrorContent } from '@shared/lib/systemErrors.js';

const statusIcons = {
  alertTriangle: AlertTriangle,
  circleAlert: CircleAlert,
  clock: Clock,
  fileWarning: FileWarning,
  lock: LockKeyhole,
  search: SearchX,
  serverCrash: ServerCrash,
  shield: ShieldAlert,
  timerReset: TimerReset,
  wifiOff: WifiOff,
};

const actionIcons = {
  back: ArrowLeft,
  home: Home,
  login: LogIn,
  refresh: RefreshCcw,
};

const toneStyles = {
  amber: {
    bar: 'bg-amber-500',
    icon: 'border-amber-300/70 bg-amber-50 text-amber-700',
    code: 'text-amber-600',
    pill: 'bg-amber-100 text-amber-800',
  },
  orange: {
    bar: 'bg-[var(--qros-orange)]',
    icon: 'border-[var(--qros-orange)]/30 bg-[var(--qros-orange)]/10 text-[var(--qros-orange)]',
    code: 'text-[var(--qros-orange)]',
    pill: 'bg-[var(--qros-orange)]/15 text-[var(--qros-orange)]',
  },
  red: {
    bar: 'bg-[var(--qros-orange)]',
    icon: 'border-[var(--qros-orange)]/35 bg-[var(--qros-orange)]/12 text-[var(--qros-orange)]',
    code: 'text-[var(--qros-orange)]',
    pill: 'bg-[var(--qros-orange)]/15 text-[var(--qros-orange)]',
  },
  slate: {
    bar: 'bg-[var(--qros-forest)]',
    icon: 'border-[var(--qros-forest)]/25 bg-[var(--qros-lime)]/25 text-[var(--qros-forest-ink)]',
    code: 'text-[var(--qros-forest)] dark:text-[var(--qros-lime)]',
    pill: 'bg-[var(--qros-forest)] text-[var(--qros-lime)]',
  },
};

const actionBaseClass =
  'inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-extrabold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--qros-orange)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto';

const actionVariants = {
  primary: 'bg-[var(--qros-orange)] text-white shadow-[0_8px_20px_rgba(196,71,26,0.3)] hover:brightness-105 active:scale-[0.98]',
  secondary:
    'border border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-ink)] hover:border-[var(--qros-forest)]/40 hover:bg-[var(--qros-cream)] active:scale-[0.98]',
};

const runClientAction = (action) => {
  if (action?.onClick) {
    action.onClick();
    return;
  }

  if (action?.type === 'reload') {
    window.location.reload();
    return;
  }

  if (action?.type === 'back') {
    if (window.history.length > 1) {
      window.history.back();
      return;
    }

    window.location.assign(action.fallbackTo || '/');
  }
};

const ErrorAction = ({ action, variant = 'primary' }) => {
  const inRouter = useInRouterContext();

  if (!action) return null;

  const Icon = actionIcons[action.icon] || actionIcons.home;
  const className = `${actionBaseClass} ${actionVariants[variant]}`;

  if (action.type === 'link' && action.to) {
    if (!inRouter) {
      return (
        <a href={action.to} className={className}>
          <Icon size={17} aria-hidden="true" />
          {action.label}
        </a>
      );
    }
    return (
      <Link to={action.to} className={className}>
        <Icon size={17} aria-hidden="true" />
        {action.label}
      </Link>
    );
  }

  return (
    <button type="button" className={className} onClick={() => runClientAction(action)}>
      <Icon size={17} aria-hidden="true" />
      {action.label}
    </button>
  );
};

const SystemErrorPage = ({
  statusCode = 500,
  eyebrow = 'Thông báo',
  title,
  message,
  details,
  primaryAction,
  secondaryAction,
  fullScreen = true,
  className = '',
}) => {
  const content = getSystemErrorContent(statusCode);
  const displayTitle = title || content.title;
  const displayMessage = message || content.message;
  const displayPrimaryAction = primaryAction === undefined ? content.primaryAction : primaryAction;
  const displaySecondaryAction =
    secondaryAction === undefined ? content.secondaryAction : secondaryAction;
  const styles = toneStyles[content.tone] || toneStyles.red;
  const Icon = statusIcons[content.icon] || AlertTriangle;

  return (
    <main
      role="alert"
      className={`qros-admin-shell flex items-center justify-center px-4 py-10 ${
        fullScreen ? 'min-h-screen' : 'min-h-64 rounded-[24px]'
      } ${className}`}
    >
      <section className="w-full max-w-xl overflow-hidden rounded-[28px] border border-[var(--qros-line)] bg-[var(--qros-white)] text-center shadow-[0_24px_60px_rgba(23,72,42,0.16)]">
        <div className={`h-2 w-full ${styles.bar}`} />

        <div className="p-6 sm:p-9">
          <div
            className={`mx-auto flex h-16 w-16 items-center justify-center rounded-[20px] border shadow-xs ${styles.icon}`}
          >
            <Icon size={30} aria-hidden="true" />
          </div>

          <span
            className={`mt-5 inline-flex items-center rounded-full px-3.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em] ${styles.pill}`}
          >
            {eyebrow}
          </span>
          <p
            className={`mt-3 break-words font-['Anton'] text-6xl font-normal uppercase leading-none tracking-wide ${styles.code}`}
          >
            {content.statusCode}
          </p>
          <h1 className="mt-3 font-['Anton'] text-2xl font-normal uppercase tracking-wide text-[var(--qros-ink)] sm:text-3xl">
            {displayTitle}
          </h1>
          <p className="mx-auto mt-3 max-w-md whitespace-pre-line break-words text-sm font-medium leading-6 text-[var(--qros-muted)]">
            {displayMessage}
          </p>

          {details && (
            <p className="mx-auto mt-4 max-w-md whitespace-pre-line break-words rounded-[20px] border border-[var(--qros-line)] bg-[var(--qros-cream)] p-3.5 text-left text-xs font-medium leading-5 text-[var(--qros-ink)]">
              {details}
            </p>
          )}

          {(displayPrimaryAction || displaySecondaryAction) && (
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <ErrorAction action={displayPrimaryAction} />
              <ErrorAction action={displaySecondaryAction} variant="secondary" />
            </div>
          )}
        </div>
      </section>
    </main>
  );
};

export default SystemErrorPage;

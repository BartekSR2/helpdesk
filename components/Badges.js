import { STATUSES, PRIORITIES } from '@/lib/constants';

const STATUS_VARIANTS = {
  new: 'text-bg-primary',
  in_progress: 'text-bg-warning',
  resolved: 'text-bg-success',
  closed: 'text-bg-secondary',
};

const PRIORITY_VARIANTS = {
  low: 'bg-light text-secondary border',
  medium: 'bg-info-subtle text-info-emphasis border border-info-subtle',
  high: 'bg-warning-subtle text-warning-emphasis border border-warning-subtle',
  critical: 'text-bg-danger',
};

const PRIORITY_ICONS = {
  low: 'bi-arrow-down',
  medium: 'bi-dash',
  high: 'bi-arrow-up',
  critical: 'bi-exclamation-octagon-fill',
};

export function StatusBadge({ status }) {
  return (
    <span className={`badge rounded-pill ${STATUS_VARIANTS[status] ?? 'text-bg-light'}`}>
      {STATUSES[status] ?? status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  return (
    <span className={`badge ${PRIORITY_VARIANTS[priority] ?? 'bg-light'}`}>
      <i className={`bi ${PRIORITY_ICONS[priority]} me-1`} aria-hidden="true" />
      {PRIORITIES[priority] ?? priority}
    </span>
  );
}

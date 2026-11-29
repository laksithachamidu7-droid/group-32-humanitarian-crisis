import {
  URGENCY_LEVELS,
  STATUS_META
} from '../data/sampleData';

const API_STATUSES = {
  pending: {
    label: 'Pending',
    color: '#f97316',
    bg: '#fff7ed'
  },
  approved: {
    label: 'Approved',
    color: '#2563eb',
    bg: '#eff6ff'
  },
  rejected: {
    label: 'Rejected',
    color: '#dc2626',
    bg: '#fef2f2'
  },
  completed: {
    label: 'Completed',
    color: '#16a34a',
    bg: '#f0fdf4'
  }
};

export function UrgencyChip({ urgency }) {
  const value = urgency?.toLowerCase();

  const meta = URGENCY_LEVELS.find(
    u => u.value === value
  );

  if (!meta) return <span>{urgency || 'Unknown'}</span>;

  return (
    <span
      className="chip"
      style={{
        color: meta.color,
        background: `${meta.color}1a`,
        border: `1px solid ${meta.color}40`
      }}
      title={meta.label}
    >
      <span
        className="chip-dot"
        style={{ background: meta.color }}
      />

      {meta.value.charAt(0).toUpperCase() +
        meta.value.slice(1)}
    </span>
  );
}

export function StatusChip({ status }) {
  const value = status?.toLowerCase();

  const meta =
    API_STATUSES[value] ||
    STATUS_META[value];

  if (!meta) return <span>{status || 'Unknown'}</span>;

  return (
    <span
      className="chip"
      style={{
        color: meta.color,
        background: meta.bg,
        border: `1px solid ${meta.color}40`
      }}
    >
      {meta.label}
    </span>
  );
}
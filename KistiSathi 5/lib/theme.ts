export const theme = {
  colors: {
    forest: '#123D2D',
    forestDeep: '#0B2C21',
    green: '#08764F',
    greenSoft: '#0FA36B',
    green2: '#174B3B',
    mint: '#E6F4EC',
    mintDeep: '#CDEBDD',
    background: '#F5F8F5',
    surface: '#FFFFFF',
    text: '#1D2B25',
    muted: '#718078',
    border: '#E2EBE5',
    hairline: '#EDF2EE',
    orange: '#F39A32',
    orangeSoft: '#FDEFD9',
    yellow: '#FDAA02',
    cream: '#FFF1DD',
    danger: '#B64242',
    dangerSoft: '#FBE4E4',
    warning: '#925A17',
    warningSoft: '#FDF0DC',
    info: '#2F6FED',
    infoSoft: '#E4EEFD',
    iosGray: '#D1D1D6'
  },
  radius: { sm: 10, md: 14, lg: 20, xl: 26, pill: 99 },
  shadow: {
    shadowColor: '#123D2D',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3
  } as const,
  spacing: { xs: 6, sm: 10, md: 16, lg: 24, xl: 32 }
};

export type StatusTone = 'green' | 'orange' | 'red' | 'blue' | 'gray';

export const statusTones: Record<string, { bg: string; fg: string; label: string }> = {
  paid: { bg: theme.colors.mint, fg: theme.colors.green, label: 'Paid' },
  active: { bg: theme.colors.mint, fg: theme.colors.green, label: 'Active' },
  approved: { bg: theme.colors.mint, fg: theme.colors.green, label: 'Approved' },
  submitted: { bg: theme.colors.infoSoft, fg: theme.colors.info, label: 'Submitted' },
  under_review: { bg: theme.colors.warningSoft, fg: theme.colors.warning, label: 'Under review' },
  info_requested: { bg: theme.colors.orangeSoft, fg: theme.colors.orange, label: 'Info requested' },
  pending: { bg: theme.colors.warningSoft, fg: theme.colors.warning, label: 'Pending' },
  rejected: { bg: theme.colors.dangerSoft, fg: theme.colors.danger, label: 'Rejected' },
  resolved: { bg: theme.colors.mint, fg: theme.colors.green, label: 'Resolved' },
  received: { bg: theme.colors.infoSoft, fg: theme.colors.info, label: 'Received' },
  overdue: { bg: theme.colors.dangerSoft, fg: theme.colors.danger, label: 'Overdue' },
  failed: { bg: theme.colors.dangerSoft, fg: theme.colors.danger, label: 'Failed' },
  closed: { bg: '#EEF1EF', fg: theme.colors.muted, label: 'Closed' }
};

export function statusTone(status?: string | null) {
  return statusTones[(status ?? '').toLowerCase()] ?? { bg: '#EEF1EF', fg: theme.colors.muted, label: status ?? 'Unknown' };
}

export const formatMoney = (n: any) => `৳${Number(n ?? 0).toLocaleString('en-BD')}`;
export const formatDate = (d: any) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
export const formatDateTime = (d: any) => (d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '—');
export const initials = (name?: string | null) => (name ?? '?').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();

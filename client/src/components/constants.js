export const SEVERITIES = ['low', 'medium', 'high', 'critical'];
export const STATUSES = ['open', 'investigating', 'resolved'];

// Mirrors the server rules; the server remains the authority
export const NEXT_ACTION = {
  open: { status: 'investigating', label: 'Start investigating' },
  investigating: { status: 'resolved', label: 'Mark resolved' },
  resolved: { status: 'investigating', label: 'Reopen' },
};

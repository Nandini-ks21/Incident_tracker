const SEVERITIES = ['low', 'medium', 'high', 'critical'];
const STATUSES = ['open', 'investigating', 'resolved'];

// Which statuses an incident may move to from its current status
const TRANSITIONS = {
  open: ['investigating'],
  investigating: ['resolved'],
  resolved: ['investigating'], // reopen
};

module.exports = { SEVERITIES, STATUSES, TRANSITIONS };

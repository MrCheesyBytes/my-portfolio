export type RuleId = 'web' | 'dns' | 'syslog' | 'gui';
export type Rules = Record<RuleId, boolean>;

export interface RuleInfo {
  id: RuleId;
  name: string;
  detail: string;
  /** Log lines, written when the traffic passes or is dropped. */
  passed: string;
  blocked: string;
  /** What the change means for the people using the network. */
  whenOn: string;
  whenOff: string;
}

export const RULES: RuleInfo[] = [
  {
    id: 'web',
    name: 'LAN to the internet',
    detail: 'Port 443',
    passed: 'Web request allowed',
    blocked: 'Web request blocked',
    whenOn: 'Workstations can browse the web.',
    whenOff: 'Workstations can no longer reach the web.',
  },
  {
    id: 'dns',
    name: 'DNS to the domain controller',
    detail: 'Port 53',
    passed: 'DNS lookup allowed',
    blocked: 'DNS lookup blocked',
    whenOn: 'OPT machines can find the domain, so logins work.',
    whenOff: 'OPT machines can’t find the domain, so logins fail.',
  },
  {
    id: 'syslog',
    name: 'Firewall logs to Splunk',
    detail: 'Port 514',
    passed: '',
    blocked: '',
    whenOn: 'Splunk sees every decision the firewall makes.',
    whenOff: 'Splunk is blind. An attack would leave no trace here.',
  },
  {
    id: 'gui',
    name: 'Internet to the firewall login',
    detail: 'Port 443',
    passed: 'Outside login page visit allowed',
    blocked: 'Outside login page visit blocked',
    whenOn: 'Anyone on the internet can now try the firewall’s login page.',
    whenOff: 'The login page is hidden from the internet.',
  },
];

export const DEFAULT_RULES: Rules = { web: true, dns: true, syslog: true, gui: false };

export interface LogEvent {
  rule: RuleId;
  passed: boolean;
}

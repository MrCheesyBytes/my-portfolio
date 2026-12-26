/** Everything written on the site lives here. Edit this file to change the words. */

export const person = {
  name: 'Danindu Bataduwage',
  email: 'danindunavoda@gmail.com',
  links: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/danindu-navoda/' },
    { label: 'GitHub', href: 'https://github.com/MrCheesyBytes' },
    { label: 'Linktree', href: 'https://linktr.ee/danindu_B' },
  ],
  labPost:
    'https://www.linkedin.com/posts/danindu-navoda_cybersecurity-securesystems-pfsense-ugcPost-7427156766221582336-dYqT',
};

export const hero =
  'I study applied cyber security at the University of South Wales, and I build networks to learn how to defend them. This is a model of one. Flip a firewall rule and see what breaks.';

export const stops = [
  {
    title: 'It starts with everyone else',
    body: 'The lab is a small business network, and red is the internet. Anything arriving from here is a stranger until a rule says otherwise. The firewall’s own login page only answers to approved addresses on the inside.',
  },
  {
    title: 'One box decides',
    body: 'pfSense sits between every network as both router and firewall. I removed the default rules and unused services, then allowed only the traffic each network needs. The four switches on top are live, so try one.',
  },
  {
    title: 'Blue is where people work',
    body: 'Windows Server 2022 runs Active Directory, DNS and DHCP here. Most of my troubleshooting led back to this corner: when a login failed, the cause was often a firewall rule quietly dropping DNS.',
  },
  {
    title: 'Yellow keeps watch',
    body: 'An Ubuntu server runs Splunk and collects the firewall’s logs over syslog. Every packet allowed or blocked ends up as a line in Splunk, so there is always something to go back and check.',
  },
];

/** Photos of the real lab. Each one appears once its file exists in public/media. */
export const evidence = [
  { file: 'lab-rules.png', alt: 'The pfSense firewall rules page from the lab', caption: 'The pfSense rules between LAN and OPT' },
  { file: 'lab-splunk.png', alt: 'A Splunk search showing firewall logs from the lab', caption: 'Firewall logs arriving in Splunk' },
  { file: 'lab-topology.png', alt: 'The virtual machines and networks in VMware Workstation', caption: 'The whole lab in VMware Workstation' },
];

export interface Project {
  title: string;
  body: string;
  tools: string;
  image: string;
  link?: string;
  published: boolean;
}

/**
 * Carried over from the old site and hidden for now.
 * Set published to true for the ones you have built, and add a link if there is one.
 */
export const projects: Project[] = [
  {
    title: 'Network security scanner',
    body: 'A Python scanner that finds open ports, identifies the services behind them and flags possible weaknesses. It limits its own speed and logs every scan.',
    tools: 'Python, Scapy, Nmap, SQLite',
    image: 'project-scanner.jpg',
    published: false,
  },
  {
    title: 'Encrypted chat',
    body: 'A peer-to-peer chat app with end-to-end encryption and a fresh key for every session, so the server never sees a readable message.',
    tools: 'TypeScript, Node.js, WebCrypto, WebSocket',
    image: 'project-chat.jpg',
    published: false,
  },
];

export const about = [
  'I’m a cyber security and networking student based in Pontypridd, Wales. I like knowing how a system fits together, because that’s usually where you find out how it comes apart.',
  'I learn best by building something, breaking it, then working out why. I care about doing that responsibly: with permission, and with a fix in mind.',
];

export const education = [
  { years: '2024 to 2027', place: 'University of South Wales', what: 'Bachelor’s degree, Applied Cyber Security' },
  { years: '2022 to 2023', place: 'Edith Cowan College', what: 'Diploma, Computer Science' },
  { years: '2022 to 2023', place: 'ACBT', what: 'Foundation programme, Computer Science' },
];

export const languages = 'I speak Sinhalese natively and English professionally.';

/** Ordered by confidence. The page sets each group smaller than the one before. */
export const skills = [
  { level: 'I use these every day', items: ['Python', 'Linux and Bash', 'Git and GitHub'] },
  {
    level: 'I built the lab with these',
    items: ['pfSense firewall rules', 'Windows Server 2022', 'Active Directory', 'DNS and DHCP', 'Ubuntu Server', 'Splunk', 'VMware Workstation', 'PowerShell'],
  },
  {
    level: 'I’m practising and studying these',
    items: ['Wireshark', 'Nmap', 'TCP/IP', 'Penetration testing', 'Web security and the OWASP Top 10', 'Cryptography', 'Threat modelling', 'Secure coding'],
  },
];

export const certificates = [
  'Career Essentials in GitHub Professional Certificate',
  'Practical GitHub Actions',
  'Practical GitHub Copilot',
  'Practical GitHub Project Management and Collaboration',
  'Practical GitHub Code Search',
];

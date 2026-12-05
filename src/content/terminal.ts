// PLAY-01 wording. The greeting is the approved board's; hire, sudo and the unknown-command line
// are the PRD's; the help lead, the sound answers and the open not-found line are the owner's
// (2026-12-04). Every other answer is built from the other content files.
export const terminalWording = {
  name: 'Terminal',
  prompt: 'C:\\VONN>',
  placeholder: 'type help',
  greeting: ['VonnOS terminal. Type ', 'help', ' and press Enter.'] as const,
  helpLead: 'Commands: ',
  hire: 'Great choice. Make it official: sudo hire vonn',
  sudoPassword: '[sudo] password for recruiter: ********',
  sudoGranted: 'Access granted. Opening CV...',
  // The label the page's resume link already uses.
  cvLink: 'Download Resume',
  soundOn: 'Sound on',
  soundOff: 'Sound off',
  unknown: (typed: string) => `'${typed}' is not recognized as a command. Try help.`,
  openMissing: (name: string) => `No section or project called '${name}'. Try projects.`,
};

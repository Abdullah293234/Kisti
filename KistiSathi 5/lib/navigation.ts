import type { AppRole, NavItem } from './types';

export const roleLabels: Record<AppRole, string> = {
  branch_manager: 'Branch Manager',
  field_manager: 'Field Manager',
  borrower: 'Borrower'
};

export const roleNavigation: Record<AppRole, NavItem[]> = {
  branch_manager: [
    { title: 'Dashboard', route: '/', icon: 'grid-outline' },
    { title: 'Case Queue', route: '/cases', icon: 'folder-open-outline' },
    { title: 'Reports', route: '/reports', icon: 'bar-chart-outline' },
    { title: 'Complaints', route: '/complaints', icon: 'chatbubble-ellipses-outline' },
    { title: 'Profile', route: '/profile', icon: 'person-outline' }
  ],
  field_manager: [
    { title: 'Dashboard', route: '/', icon: 'grid-outline' },
    { title: 'Borrowers', route: '/borrowers', icon: 'people-outline' },
    { title: 'My Cases', route: '/cases', icon: 'folder-open-outline' },
    { title: 'Voice AI', route: '/voice', icon: 'mic-outline' },
    { title: 'Profile', route: '/profile', icon: 'person-outline' }
  ],
  borrower: [
    { title: 'Home', route: '/', icon: 'home-outline' },
    { title: 'Loan', route: '/loan', icon: 'wallet-outline' },
    { title: 'Passbook', route: '/passbook', icon: 'book-outline' },
    { title: 'My Cases', route: '/cases', icon: 'folder-open-outline' },
    { title: 'Profile', route: '/profile', icon: 'person-outline' }
  ]
};

export const allScreens = [
  'Dashboard','Case Queue','Case Review','Verification','Decision','Case Outcome','Case Activity Timeline',
  'Branch Reports','Borrower Directory','Borrower Profile','New Hardship Case','My Cases','Bangla Voice AI',
  'Transcript Review','Loan Details','Payment History','Digital Passbook','Payment Receipt','Case Update',
  'Payment Issue Review','Complaints','Notifications','Policy Guide','Help & Support','Profile'
];

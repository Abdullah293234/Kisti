export type AppRole = 'branch_manager' | 'field_manager' | 'borrower';
export type Profile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: AppRole;
  branch_id: string | null;
  created_at?: string;
};
export type NavItem = { title: string; route: string; icon: string };

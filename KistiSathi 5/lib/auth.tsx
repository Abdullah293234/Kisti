import React, { createContext, useContext, useState } from 'react';
import type { Profile } from './types';

type DemoSession = { user: { id: string; email: string } };
type AuthState = {
  session: DemoSession | null;
  profile: Profile | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  signIn: (role?: Profile['role']) => void;
  signOut: () => void;
};
const Ctx = createContext<AuthState>({
  session: null, profile: null, loading: false,
  refreshProfile: async () => { }, signIn: () => { }, signOut: () => { }
});
const demoProfiles: Record<Profile['role'], Profile> = {
  borrower: { id: 'demo-user', full_name: 'Rahim Uddin', phone: '01711000001', role: 'borrower', branch_id: 'branch-01' },
  field_manager: { id: 'demo-field', full_name: 'Nasrin Akter', phone: '01711000002', role: 'field_manager', branch_id: 'branch-01' },
  branch_manager: { id: 'demo-branch', full_name: 'Tanvir Hasan', phone: '01711000003', role: 'branch_manager', branch_id: 'branch-01' }
};
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<Profile['role']>('borrower');
  const [signedIn, setSignedIn] = useState(false);
  const signIn = (nextRole: Profile['role'] = 'borrower') => { setRole(nextRole); setSignedIn(true); };
  const signOut = () => setSignedIn(false);
  const profile = signedIn ? demoProfiles[role] : null;
  const session = signedIn ? { user: { id: profile!.id, email: role + '@demo.kistisathi.test' } } : null;
  return <Ctx.Provider value={{ session, profile, loading: false, refreshProfile: async () => { }, signIn, signOut }}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);

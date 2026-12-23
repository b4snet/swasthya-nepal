import type { NavModule } from './modules';

// The module catalogue remains the source of destinations and role visibility.
const PRIORITIES: Record<string, string[]> = {
  doctor: ['clinical', 'mywork', 'emergency', 'inpatient', 'oncology', 'laboratory'],
  nurse: ['mywork', 'inpatient', 'clinical', 'emergency', 'icu'],
  receptionist: ['clinical', 'mywork', 'emergency'],
  pharmacist: ['pharmacy', 'mywork', 'procurement'],
  lab_technician: ['laboratory', 'bloodbank', 'mywork'],
  lab_supervisor: ['laboratory', 'bloodbank', 'quality'],
  radiologist: ['radiology', 'clinical', 'mywork'],
  radiographer: ['radiology', 'clinical', 'mywork'],
  billing_clerk: ['finance', 'mywork'],
  org_finance: ['finance', 'analytics', 'admin'],
  hospital_admin: ['admin', 'clinical', 'emergency', 'inpatient', 'finance'],
  branch_manager: ['mywork', 'clinical', 'finance'],
  org_admin: ['admin', 'analytics', 'finance', 'staff'],
  superadmin: ['admin', 'analytics', 'clinical', 'quality'],
  support_agent: ['communications', 'mywork'],
};

export function preferredModules(modules: NavModule[], roles: string[]): NavModule[] {
  const priority = [...new Set(roles.flatMap((role) => PRIORITIES[role] ?? []))];
  return modules.filter((m) => !m.persistent).slice().sort((a, b) => {
    const rank = (key: string) => {
      const index = priority.indexOf(key);
      return index < 0 ? priority.length : index;
    };
    return rank(a.key) - rank(b.key);
  });
}

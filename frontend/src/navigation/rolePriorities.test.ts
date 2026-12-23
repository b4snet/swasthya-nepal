import { describe, expect, it } from 'vitest';
import { MODULES, filterModulesByRole } from './modules';
import { preferredModules } from './rolePriorities';

describe('role workspace ordering', () => {
  it.each([
    ['doctor', 'clinical'],
    ['nurse', 'mywork'],
    ['pharmacist', 'pharmacy'],
    ['lab_technician', 'laboratory'],
    ['radiologist', 'radiology'],
    ['billing_clerk', 'finance'],
    ['hospital_admin', 'admin'],
    ['org_finance', 'finance'],
  ])('prioritizes %s workspaces', (role, first) => {
    const allowed = filterModulesByRole(MODULES, (r) => r === role);
    const ordered = preferredModules(allowed, [role]);
    expect(ordered[0].key).toBe(first);
    expect(ordered.every((m) => allowed.some((a) => a.key === m.key))).toBe(true);
    expect(ordered.some((m) => m.persistent)).toBe(false);
  });

  it('keeps standalone workspaces available to authorized roles', () => {
    const allowed = filterModulesByRole(MODULES, (r) => r === 'nurse');
    expect(allowed.some((m) => m.key === 'mywork')).toBe(true);
  });

  it('preserves catalogue order for roles without a preference', () => {
    const allowed = filterModulesByRole(MODULES, (r) => r === 'doctor');
    expect(preferredModules(allowed, ['unknown']).map((m) => m.key))
      .toEqual(allowed.filter((m) => !m.persistent).map((m) => m.key));
  });
});

import type { AvailabilityStatus, ClassLevel, FeeUnit, ProviderType, TeachingMode } from '../types/tutor';

export function formatFee(amount: number | null, unit: FeeUnit): string {
  if (amount === null || Number.isNaN(amount)) return 'Contact for fee';
  const formatted = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(amount);
  return `₹${formatted} / ${unit}`;
}

export function formatTeachingMode(mode: TeachingMode): string {
  switch (mode) {
    case 'home':
      return 'Home Tuition';
    case 'classroom':
      return 'Classroom';
    case 'both':
      return 'Home & Classroom';
  }
}

export function formatProviderType(type: ProviderType): string {
  return type === 'coaching_centre' ? 'Coaching Centre' : 'Individual Tutor';
}

export function formatAvailability(status: AvailabilityStatus): { label: string; dotClass: string } {
  switch (status) {
    case 'accepting':
      return { label: 'Accepting students', dotClass: 'bg-emerald-500' };
    case 'limited':
      return { label: 'Limited slots', dotClass: 'bg-amber-500' };
    case 'full':
      return { label: 'Currently full', dotClass: 'bg-rose-400' };
  }
}

export function formatClassRange(levels: ClassLevel[]): string {
  if (!levels.length) return 'Classes TBD';
  const sorted = [...levels].sort((a, b) => a.sort_order - b.sort_order);
  const first = sorted[0].sort_order;
  const last = sorted[sorted.length - 1].sort_order;
  if (first === last) return `Class ${first}`;
  // Check contiguous
  const contiguous = sorted.every((lvl, idx) => idx === 0 || lvl.sort_order === sorted[idx - 1].sort_order + 1);
  if (contiguous) return `Class ${first}–${last}`;
  return sorted.map((l) => l.sort_order).join(', ');
}

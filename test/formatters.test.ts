import { describe, it, expect } from 'vitest';
import {
  formatInr,
  formatPercent,
  formatQuantity,
  formatBusinessDate,
  formatDateTime,
  toWholeNumberString,
  isWholeNumberInput,
} from '../src/utils/formatters';

describe('Formatters & Value Serialization', () => {
  describe('formatInr', () => {
    it('formats numbers as whole integers with Indian currency notation (lakhs & crores)', () => {
      expect(formatInr('1000.00')).toBe('₹1,000');
      expect(formatInr('100000.00')).toBe('₹1,00,000');
      expect(formatInr('1234567.89')).toBe('₹12,34,568');
      expect(formatInr('50')).toBe('₹50');
    });

    it('formats negative monetary amounts with negative sign', () => {
      expect(formatInr('-1500.50')).toBe('-₹1,501');
      expect(formatInr('-25000.00')).toBe('-₹25,000');
      expect(formatInr('-0.20')).toBe('₹0');
    });

    it('returns "Not available" for null, undefined, or empty values without assuming ₹0', () => {
      expect(formatInr(null)).toBe('Not available');
      expect(formatInr(undefined)).toBe('Not available');
      expect(formatInr('')).toBe('Not available');
      expect(formatInr(null, 'Unknown')).toBe('Unknown');
    });

    it('rounds fractional values cleanly to whole integers without IEEE-754 precision loss', () => {
      expect(formatInr('0.30')).toBe('₹0');
      expect(formatInr('0.50')).toBe('₹1');
      expect(formatInr('99999999.99')).toBe('₹10,00,00,000');
    });
  });

  describe('formatPercent & whole-number input helpers', () => {
    it('formats percentages as whole integers', () => {
      expect(formatPercent('15.00')).toBe('15%');
      expect(formatPercent('96.71')).toBe('97%');
      expect(formatPercent('0.00')).toBe('0%');
      expect(formatPercent(null)).toBe('0%');
    });

    it('converts decimal strings to whole-number input strings', () => {
      expect(toWholeNumberString('450.00')).toBe('450');
      expect(toWholeNumberString('15.60')).toBe('16');
      expect(toWholeNumberString(null, '0')).toBe('0');
    });

    it('accepts only whole digits in isWholeNumberInput', () => {
      expect(isWholeNumberInput('')).toBe(true);
      expect(isWholeNumberInput('0')).toBe(true);
      expect(isWholeNumberInput('125')).toBe(true);
      expect(isWholeNumberInput('12.5')).toBe(false);
      expect(isWholeNumberInput('0.06')).toBe(false);
      expect(isWholeNumberInput('-5')).toBe(false);
    });
  });

  describe('formatQuantity', () => {
    it('formats whole integer pieces strictly without fractional units', () => {
      expect(formatQuantity(15)).toBe('15 pcs');
      expect(formatQuantity('120', 'units')).toBe('120 units');
      expect(formatQuantity(0)).toBe('0 pcs');
    });

    it('handles null, undefined or empty quantity with fallback', () => {
      expect(formatQuantity(null)).toBe('0');
      expect(formatQuantity(undefined, 'pcs', '—')).toBe('—');
    });
  });

  describe('formatBusinessDate', () => {
    it('preserves literal YYYY-MM-DD business date without UTC shifting', () => {
      // Date must remain exactly Nov 23, 2026 regardless of client machine timezone
      expect(formatBusinessDate('2026-11-23')).toBe('23 Nov 2026');
      expect(formatBusinessDate('2026-01-01')).toBe('1 Jan 2026');
      expect(formatBusinessDate('2026-12-31')).toBe('31 Dec 2026');
    });

    it('returns fallback for empty date strings', () => {
      expect(formatBusinessDate(null)).toBe('—');
      expect(formatBusinessDate('')).toBe('—');
    });
  });

  describe('formatDateTime', () => {
    it('formats ISO timestamp in Asia/Kolkata timezone', () => {
      const formatted = formatDateTime('2026-11-23T05:30:00Z');
      expect(formatted).toContain('Nov');
      expect(formatted).toContain('2026');
    });

    it('returns fallback for invalid or null dates', () => {
      expect(formatDateTime(null)).toBe('—');
      expect(formatDateTime('invalid-date')).toBe('—');
    });
  });
});

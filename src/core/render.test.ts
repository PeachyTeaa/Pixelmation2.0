import { describe, expect, it } from 'vitest';
import { cellEdges } from './render';

describe('cellEdges', () => {
  it('при целом масштабе даёт ровные шаги', () => {
    expect(cellEdges(3, 8, 1)).toEqual([0, 8, 16, 24]);
    expect(cellEdges(2, 8, 2)).toEqual([0, 16, 32]);
  });

  it('при дробном масштабе экрана все границы — целые пиксели без зазоров', () => {
    const edges = cellEdges(110, 7, 1.25);
    expect(edges).toHaveLength(111);
    expect(edges[0]).toBe(0);
    expect(edges[110]).toBe(Math.round(110 * 7 * 1.25));
    for (let i = 1; i < edges.length; i++) {
      expect(Number.isInteger(edges[i])).toBe(true);
      // Каждая клетка шириной floor или ceil от идеальной — ни щелей, ни нахлёстов.
      expect(edges[i] - edges[i - 1]).toBeGreaterThanOrEqual(8);
      expect(edges[i] - edges[i - 1]).toBeLessThanOrEqual(9);
    }
  });
});

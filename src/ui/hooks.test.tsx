import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useEditorStore } from '~/state/store';
import { useHotkeys } from './hooks';

const store = () => useEditorStore.getState();

function press(key: string, modifiers: Partial<KeyboardEventInit> = {}) {
  window.dispatchEvent(new KeyboardEvent('keydown', { code: key, bubbles: true, ...modifiers }));
}

function release(key: string, modifiers: Partial<KeyboardEventInit> = {}) {
  window.dispatchEvent(new KeyboardEvent('keyup', { code: key, bubbles: true, ...modifiers }));
}

describe('пипетка на зажатом Alt', () => {
  beforeEach(() => {
    localStorage.clear();
    store().newDocument('texture', 4, 4, 'лиса');
    store().setTool('rect');
    renderHook(() => useHotkeys({ onSave: vi.fn(), onSaveAs: vi.fn(), onToggleHelp: vi.fn() }));
  });

  it('пока Alt зажат — пипетка, отпустили — прежний инструмент', () => {
    press('AltLeft', { altKey: true });
    expect(store().tool).toBe('picker');
    release('AltLeft');
    expect(store().tool).toBe('rect');
  });

  it('автоповтор Alt не затирает запомненный инструмент', () => {
    press('AltRight', { altKey: true });
    press('AltRight', { altKey: true, repeat: true });
    release('AltRight');
    expect(store().tool).toBe('rect');
  });

  it('уход из окна с зажатым Alt тоже возвращает инструмент', () => {
    press('AltLeft', { altKey: true });
    window.dispatchEvent(new Event('blur'));
    expect(store().tool).toBe('rect');
  });

  it('если инструмент сменили во время удержания — не перебиваем выбор', () => {
    press('AltLeft', { altKey: true });
    store().setTool('fill');
    release('AltLeft');
    expect(store().tool).toBe('fill');
  });

  it('AltGr (Ctrl+Alt) пипетку не включает', () => {
    press('AltRight', { altKey: true, ctrlKey: true });
    expect(store().tool).toBe('rect');
  });
});

describe('горячие клавиши сохранения', () => {
  const onSave = vi.fn();
  const onSaveAs = vi.fn();
  const onToggleHelp = vi.fn();

  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    store().newDocument('texture', 4, 4, 'лиса');
    renderHook(() => useHotkeys({ onSave, onSaveAs, onToggleHelp }));
  });

  it('Ctrl+S сохраняет поверх файла', () => {
    press('KeyS', { ctrlKey: true });
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSaveAs).not.toHaveBeenCalled();
  });

  it('Ctrl+Shift+S сохраняет как новый файл', () => {
    press('KeyS', { ctrlKey: true, shiftKey: true });
    expect(onSaveAs).toHaveBeenCalledTimes(1);
    expect(onSave).not.toHaveBeenCalled();
  });

  it('Cmd+Shift+S на маке делает то же самое', () => {
    press('KeyS', { metaKey: true, shiftKey: true });
    expect(onSaveAs).toHaveBeenCalledTimes(1);
  });

  it('без модификатора S ничего не сохраняет', () => {
    press('KeyS');
    expect(onSave).not.toHaveBeenCalled();
    expect(onSaveAs).not.toHaveBeenCalled();
  });
});

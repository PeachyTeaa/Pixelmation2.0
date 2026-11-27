import { useState } from 'react';
import { useEditorStore } from '~/state/store';
import { exportAnimationGif, exportSlidePng, exportTexturePng } from '~/services/exportImage';
import { currentAnimation, currentTexture, saveCurrentDocument } from '~/services/save';
import { saveTexture } from '~/services/files';
import { toast, toastError } from '~/services/toast';
import { Button, Field, Label, Panel, Row, Switch } from './kit';
import styles from './Editor.module.css';

const SCALES = [1, 4, 8, 16];
/** Ходовые задержки кадра GIF, мс. GIF хранит время в сотых секунды, поэтому шаг — 10 мс. */
const GIF_PRESETS = [40, 80, 120];

/** Кадров в секунду для задержки в мс — подпись для человека. */
function fps(delayMs: number): string {
  const value = 1000 / delayMs;
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export function ExportPanel() {
  const mode = useEditorStore((state) => state.mode);
  const animationTab = useEditorStore((state) => state.animationTab);
  const currentSlide = useEditorStore((state) => state.currentSlide);
  const canvasBg = useEditorStore((state) => state.canvasBg);
  const speed = useEditorStore((state) => state.speed);
  const [scale, setScale] = useState(8);
  const [withBackground, setWithBackground] = useState(false);
  // null — брать скорость из превью; число — своя задержка кадра для GIF
  const [gifSpeed, setGifSpeed] = useState<number | null>(null);

  const background = withBackground ? canvasBg : null;
  const gifDelay = gifSpeed ?? speed;

  const run = async (action: () => Promise<string> | string) => {
    try {
      toast(`Готово: ${await action()}`);
    } catch (error) {
      toastError(error);
    }
  };

  return (
    <Panel title="Экспорт">
      <Button variant="primary" block onClick={() => saveCurrentDocument()}>
        Сохранить {mode === 'texture' ? '.pxlmt' : '.pxlma'} · Ctrl+S
      </Button>

      <Switch checked={withBackground} onChange={setWithBackground}>
        Подложить фон холста
      </Switch>

      <Field label="Масштаб картинки">
        <Row>
          {SCALES.map((value) => (
            <Button key={value} size="sm" active={scale === value} onClick={() => setScale(value)}>
              ×{value}
            </Button>
          ))}
        </Row>
      </Field>

      {mode === 'texture' ? (
        <Button block onClick={() => run(() => exportTexturePng(currentTexture(), { scale, background }))}>
          PNG текстуры
        </Button>
      ) : (
        <>
          {animationTab === 'texture' && (
            <Button block onClick={() => run(() => saveTexture(currentTexture()))}>
              Текстура .pxlmt
            </Button>
          )}
          <Button
            block
            onClick={() => run(() => exportSlidePng(currentAnimation(), currentSlide, { scale, background }))}
          >
            PNG текущего кадра
          </Button>
          <Field label={`Скорость GIF · ${gifDelay} мс на кадр (≈${fps(gifDelay)} к/с)`}>
            <input
              className={styles.slider}
              type="range"
              min={20}
              max={1000}
              step={10}
              value={gifDelay}
              onChange={(event) => setGifSpeed(+event.target.value)}
            />
            <Row>
              {GIF_PRESETS.map((value) => (
                <Button key={value} size="sm" active={gifDelay === value} onClick={() => setGifSpeed(value)}>
                  {value} мс
                </Button>
              ))}
              <Button size="sm" active={gifSpeed === null} onClick={() => setGifSpeed(null)}>
                Как в превью
              </Button>
            </Row>
          </Field>
          <Button
            block
            onClick={() =>
              run(() => exportAnimationGif(currentAnimation(), { scale, delayMs: gifDelay, background }))
            }
          >
            GIF анимации · {gifDelay} мс
          </Button>
        </>
      )}

      <Label>
        <span className={styles.refInfo}>Ctrl+Z — отмена, Ctrl+Shift+Z — повтор</span>
      </Label>
    </Panel>
  );
}

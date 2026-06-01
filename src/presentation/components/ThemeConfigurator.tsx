import type { useHarbourHomeTheme } from '../hooks/useHarbourHomeTheme';

export interface ThemeConfiguratorProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly themeControl: ReturnType<typeof useHarbourHomeTheme>;
}

export function ThemeConfigurator({ open, onClose, themeControl }: ThemeConfiguratorProps) {
  const { theme, presets, setAccent, setBackground, resetTheme } = themeControl;

  if (!open) return null;

  return (
    <div className="theme-modal" role="dialog" aria-modal="true" aria-labelledby="theme-modal-title">
      <button type="button" className="theme-modal__backdrop" aria-label="Close" onClick={onClose} />
      <div className="theme-modal__panel">
        <h2 id="theme-modal-title" className="theme-modal__title">
          Theme configurator
        </h2>
        <p className="theme-modal__hint">Applies to the Harbour home page only. Apps keep their own styling.</p>

        <label className="theme-modal__field">
          <span>Accent colour</span>
          <div className="theme-modal__hex-row">
            <input
              type="color"
              value={theme.accent}
              onChange={(e) => setAccent(e.target.value)}
              aria-label="Accent colour picker"
            />
            <input
              type="text"
              className="theme-modal__hex-input"
              value={theme.accent}
              onChange={(e) => setAccent(e.target.value)}
              spellCheck={false}
            />
          </div>
        </label>

        <label className="theme-modal__field">
          <span>Background</span>
          <div className="theme-modal__hex-row">
            <input
              type="color"
              value={theme.background}
              onChange={(e) => setBackground(e.target.value)}
              aria-label="Background colour picker"
            />
            <input
              type="text"
              className="theme-modal__hex-input"
              value={theme.background}
              onChange={(e) => setBackground(e.target.value)}
              spellCheck={false}
            />
          </div>
        </label>

        <div className="theme-modal__swatches" role="list" aria-label="Preset colours">
          {presets.map((hex) => (
            <button
              key={hex}
              type="button"
              className={`theme-modal__swatch${hex === theme.accent ? ' theme-modal__swatch--active' : ''}`}
              style={{ backgroundColor: hex }}
              title={hex}
              aria-label={`Use accent ${hex}`}
              onClick={() => setAccent(hex)}
            />
          ))}
        </div>

        <div className="theme-modal__actions">
          <button type="button" className="harbour-btn harbour-btn--ghost harbour-btn--sm" onClick={resetTheme}>
            Reset default
          </button>
          <button type="button" className="harbour-btn harbour-btn--primary harbour-btn--sm" onClick={onClose}>
            OK
          </button>
        </div>
      </div>
    </div>
  );
}

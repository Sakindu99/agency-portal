/**
 * Reusable numeric amount input paired with a $100-step slider.
 * - No stuck leading "0" when empty
 * - No browser up/down number spinner arrows
 * - Users can either type any exact amount OR drag the $100-step slider
 */
export default function AmountSliderInput({
  label,
  value,
  onChange,
  currency = 'USD',
  min = 0,
  max = 10000,
  step = 100,
  placeholder = 'e.g. 1000',
  showSlider = true,
}) {
  const numericValue = value === '' || value === null || value === undefined ? 0 : Number(value) || 0;
  const displayValue = numericValue === 0 && value !== '0' ? '' : String(value ?? '');
  const sliderValue = Math.min(max, Math.max(min, Math.round(numericValue / step) * step));
  const prefix = currency === 'USD' ? '$' : `${currency} `;

  const handleTextChange = (e) => {
    const cleaned = e.target.value.replace(/[^\d]/g, '').replace(/^0+(?=\d)/, '');
    onChange(cleaned === '' ? '' : Number(cleaned));
  };

  return (
    <div>
      {label && (
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            {label}
          </label>
          {showSlider && (
            <span className="text-xs font-semibold text-brand-600 dark:text-brand-400">
              {prefix}
              {numericValue.toLocaleString()}
            </span>
          )}
        </div>
      )}

      <div className="relative flex items-center">
        <span className="pointer-events-none absolute left-3.5 text-xs font-semibold text-slate-400">
          {prefix.trim()}
        </span>
        <input
          type="text"
          inputMode="numeric"
          value={displayValue}
          onChange={handleTextChange}
          placeholder={placeholder}
          className={`input-field ${currency === 'USD' ? 'pl-8' : 'pl-14'}`}
        />
      </div>

      {showSlider && (
        <div className="mt-2">
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={sliderValue}
            onChange={(e) => onChange(Number(e.target.value))}
            className="w-full cursor-pointer accent-brand-600"
          />
          <div className="mt-0.5 flex justify-between text-[10px] font-medium text-slate-400">
            <span>
              {prefix}
              {min.toLocaleString()}
            </span>
            <span>
              {prefix}
              {step} steps
            </span>
            <span>
              {prefix}
              {max.toLocaleString()}+
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

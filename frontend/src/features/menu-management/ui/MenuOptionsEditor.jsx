import { AlertCircle, Plus, Trash2 } from 'lucide-react';

const MenuOptionsEditor = ({
  itemOptions,
  errors,
  onAddOption,
  onRemoveOption,
  onUpdateOption,
  onAddValue,
  onRemoveValue,
  onUpdateValue,
}) => (
  <div className="space-y-4 border-t border-[var(--qros-line)] pt-5">
    <div className="flex items-center justify-between gap-3 px-1">
      <h3 className="flex items-center gap-2.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--qros-ink)]">
        <span className="h-4 w-1 rounded-full bg-[var(--qros-orange)]" />
        Tùy Chọn Mở Rộng
        <span className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)] px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
          {itemOptions.length}
        </span>
      </h3>
      <button
        type="button"
        onClick={onAddOption}
        className="inline-flex items-center gap-1.5 rounded-full bg-[var(--qros-forest)] px-4 py-2 text-xs font-extrabold text-[var(--qros-lime)] shadow-xs transition hover:brightness-110 active:scale-95"
      >
        <Plus size={14} /> Thêm Nhóm
      </button>
    </div>

    <div className="space-y-5">
      {itemOptions.map((opt, optIdx) => (
        <div
          key={optIdx}
          className="group/option relative space-y-5 rounded-[22px] border border-[var(--qros-line)] bg-[var(--qros-cream)]/65 p-5 transition-all duration-300 sm:p-6"
        >
          <button
            type="button"
            onClick={() => onRemoveOption(optIdx)}
            title="Xóa nhóm tùy chọn"
            aria-label="Xóa nhóm tùy chọn"
            className="absolute -right-2.5 -top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-[var(--qros-orange)]/30 bg-[var(--qros-white)] text-[var(--qros-orange)] opacity-90 shadow-md transition-all hover:bg-[var(--qros-orange)] hover:text-white focus:opacity-100 sm:opacity-80 group-hover/option:opacity-100"
          >
            <Trash2 size={15} />
          </button>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="md:col-span-6">
              <label className="mb-1.5 ml-1 block text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
                Tên nhóm tùy chọn
              </label>
              <input
                type="text"
                placeholder="Ví dụ: Kích cỡ, Topping..."
                className={`w-full rounded-[14px] border bg-[var(--qros-white)] px-4 py-2.5 text-sm font-bold text-[var(--qros-ink)] outline-none transition placeholder:text-[var(--qros-muted)]/70 focus:border-[var(--qros-forest)] focus:ring-2 focus:ring-[var(--qros-lime)]/40 ${
                  errors[`option_${optIdx}_name`]
                    ? 'border-[var(--qros-orange)] ring-2 ring-[var(--qros-orange)]/25'
                    : 'border-[var(--qros-line)]'
                }`}
                value={opt.name}
                onChange={(e) => onUpdateOption(optIdx, 'name', e.target.value)}
              />
              {errors[`option_${optIdx}_name`] && (
                <p className="mt-1.5 flex items-center gap-1 text-[10px] font-bold text-[var(--qros-orange)]">
                  <AlertCircle size={10} /> {errors[`option_${optIdx}_name`]}
                </p>
              )}
            </div>
            <div className="md:col-span-3">
              <label className="mb-1.5 ml-1 block text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
                Bắt buộc?
              </label>
              <label className="flex h-[42px] cursor-pointer items-center justify-center rounded-[14px] border border-[var(--qros-line)] bg-[var(--qros-white)] transition-colors hover:border-[var(--qros-forest)]/40 hover:bg-[var(--qros-cream)]/40">
                <input
                  type="checkbox"
                  className="h-4 w-4 cursor-pointer rounded accent-[var(--qros-forest)]"
                  checked={opt.required ?? false}
                  onChange={(e) => onUpdateOption(optIdx, 'required', e.target.checked)}
                />
                <span className="ml-2 text-xs font-bold text-[var(--qros-ink)]">Yêu cầu chọn</span>
              </label>
            </div>
            <div className="md:col-span-3">
              <label className="mb-1.5 ml-1 block text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
                Chọn tối đa
              </label>
              <input
                type="number"
                placeholder="Max"
                className={`w-full rounded-[14px] border bg-[var(--qros-white)] px-4 py-2.5 text-center font-mono text-sm font-bold text-[var(--qros-ink)] outline-none transition focus:border-[var(--qros-forest)] focus:ring-2 focus:ring-[var(--qros-lime)]/40 ${
                  errors[`option_${optIdx}_max`]
                    ? 'border-[var(--qros-orange)] ring-2 ring-[var(--qros-orange)]/25'
                    : 'border-[var(--qros-line)]'
                }`}
                value={opt.maxSelection}
                onChange={(e) =>
                  onUpdateOption(optIdx, 'maxSelection', parseInt(e.target.value) || 1)
                }
              />
              {errors[`option_${optIdx}_max`] && (
                <p className="mt-1 text-center text-[10px] font-bold text-[var(--qros-orange)]">
                  {errors[`option_${optIdx}_max`]}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <p className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
                <span className="h-0.5 w-3 bg-[var(--qros-line)]" /> Các giá trị lựa chọn
              </p>
              {errors[`option_${optIdx}_values`] && (
                <p className="flex items-center gap-1 text-[10px] font-bold text-[var(--qros-orange)]">
                  <AlertCircle size={10} /> {errors[`option_${optIdx}_values`]}
                </p>
              )}
              <button
                type="button"
                onClick={() => onAddValue(optIdx)}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--qros-orange)]/10 px-3 py-1 text-[10px] font-extrabold uppercase text-[var(--qros-orange)] transition hover:bg-[var(--qros-orange)] hover:text-white"
              >
                <Plus size={12} /> Thêm giá trị
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {opt.optionValues.map((val, valIdx) => (
                <div key={valIdx} className="grid grid-cols-12 items-center gap-2.5">
                  <div className="col-span-7">
                    <input
                      type="text"
                      placeholder="Tên (Size L, Thêm đường...)"
                      className={`w-full rounded-[12px] border bg-[var(--qros-white)] px-3.5 py-2.5 text-xs font-semibold text-[var(--qros-ink)] outline-none transition placeholder:text-[var(--qros-muted)]/70 focus:border-[var(--qros-forest)] ${
                        errors[`option_${optIdx}_val_${valIdx}_name`]
                          ? 'border-[var(--qros-orange)]'
                          : 'border-[var(--qros-line)]'
                      }`}
                      value={val.name}
                      onChange={(e) => onUpdateValue(optIdx, valIdx, 'name', e.target.value)}
                    />
                    {errors[`option_${optIdx}_val_${valIdx}_name`] && (
                      <p className="mt-1 flex items-center gap-1 text-[10px] font-bold text-[var(--qros-orange)]">
                        <AlertCircle size={10} /> {errors[`option_${optIdx}_val_${valIdx}_name`]}
                      </p>
                    )}
                  </div>
                  <div className="col-span-4">
                    <div className="relative">
                      <input
                        type="number"
                        placeholder="+0"
                        className="w-full rounded-[12px] border border-[var(--qros-line)] bg-[var(--qros-white)] py-2.5 pl-3 pr-11 font-mono text-xs font-bold text-[var(--qros-forest)] outline-none transition focus:border-[var(--qros-forest)] dark:text-[var(--qros-lime)]"
                        value={val.extraPrice}
                        onChange={(e) =>
                          onUpdateValue(
                            optIdx,
                            valIdx,
                            'extraPrice',
                            parseFloat(e.target.value) || 0,
                          )
                        }
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-bold text-[var(--qros-muted)]">
                        VND
                      </span>
                    </div>
                    {errors[`option_${optIdx}_val_${valIdx}_extraPrice`] && (
                      <p className="mt-1 flex items-center gap-1 text-[10px] font-bold text-[var(--qros-orange)]">
                        <AlertCircle size={10} />{' '}
                        {errors[`option_${optIdx}_val_${valIdx}_extraPrice`]}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveValue(optIdx, valIdx)}
                    className="col-span-1 flex items-center justify-center text-[var(--qros-muted)] transition-all hover:scale-110 hover:text-[var(--qros-orange)]"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              {opt.optionValues.length === 0 && (
                <p className="rounded-[14px] border border-dashed border-[var(--qros-line)] bg-[var(--qros-white)]/60 py-4 text-center text-[11px] italic text-[var(--qros-muted)]">
                  Chưa có giá trị nào. Nhấn &quot;Thêm giá trị&quot; để bắt đầu.
                </p>
              )}
            </div>
          </div>
        </div>
      ))}
      {itemOptions.length === 0 && (
        <div className="rounded-[20px] border-2 border-dashed border-[var(--qros-line)] bg-[var(--qros-cream)]/45 py-10 text-center">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
            Món này chưa có tùy chọn đi kèm
          </p>
        </div>
      )}
    </div>
  </div>
);

export default MenuOptionsEditor;

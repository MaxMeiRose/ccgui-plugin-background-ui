import { React, useState } from "../react-context";
import type { GuiThemeManager } from "../theme-manager";
import { DEFAULT_TEXT_CONTRAST, textContrastStyle } from "../theme-palette";

interface Props {
  manager: GuiThemeManager;
  saved: number;
}

export function TextContrastSection({ manager, saved }: Props) {
  const [draft, setDraft] = useState<number | null>(null);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const value = draft ?? saved;
  const dirty = value !== saved;
  const message = { idle: dirty ? "尚未保存" : "", saving: "正在保存…", saved: "已保存", error: "保存失败，可再次点击保存。" }[status];

  const save = async () => {
    if (!dirty || status === "saving") return;
    setStatus("saving");
    try {
      await manager.updateConfig({ textContrast: value });
      setDraft(null);
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  };

  return <section className="ms-theme-section" aria-label="文字对比度设置">
    <h4>文字对比度</h4>
    <div className="ms-contrast-layout">
      <div className="ms-theme-slider">
        <span>柔和<output>{value} / 100</output>清晰</span>
        <div className="ms-effort-track">
          <div className="ms-effort-fill" style={{ width: `calc(${value / 100} * (100% - 21px) + 21px)` }} />
          <input className="ms-range" type="range" min={0} max={100} step={1} aria-label="文字对比度"
            value={value} disabled={status === "saving"} onChange={event => {
              const next = event.currentTarget.valueAsNumber;
              setDraft(next === saved ? null : next);
              setStatus("idle");
            }} />
        </div>
        <p className="ms-contrast-hint">默认 {DEFAULT_TEXT_CONTRAST}。调节时只更新预览，保存后应用到整个界面。</p>
        <div className="ms-contrast-actions">
          <button type="button" disabled={!dirty || status === "saving"} onClick={() => void save()}>保存</button>
          <span role={status === "error" ? "alert" : "status"}>{message}</span>
        </div>
      </div>
      <figure className="ms-contrast-example">
        <figcaption>实时预览</figcaption>
        <div role="group" aria-label="文字对比度预览" className="ms-contrast-preview bg-background-primary-default"
          style={textContrastStyle(value) as React.CSSProperties}>
          <aside className="bg-background-secondary-default">
            <small className="text-text-tertiary">侧栏</small>
            <span className="text-text-secondary">文件</span>
            <span className="text-text-primary">README.md</span>
          </aside>
          <div>
            <small className="text-text-tertiary">设置 / 插件</small>
            <span className="text-text-primary">背景和 UI 优化</span>
            <span className="text-text-secondary">调整主题、壁纸和文字对比度</span>
          </div>
        </div>
      </figure>
    </div>
  </section>;
}

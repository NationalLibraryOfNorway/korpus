import React, { useEffect, useRef } from 'react';

/**
 * A non-modal dialog that floats over the page: a title, an explicit × in the top right corner,
 * and Escape to close. Focus moves to its first control when it opens, so the keyboard is in
 * the box while the results under it can still change. The caller returns focus on close.
 */
export const DialogPanel: React.FC<{
  title: string;
  closeLabel: string;
  onClose: () => void;
  className?: string;
  /** Small buttons for the box's own subject, placed in the top right beside ×. */
  actions?: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, closeLabel, onClose, className, actions, children }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const first = root.querySelector<HTMLElement>(
      '.dialog-panel-body :is(button, input, select, textarea, a[href], [tabindex]:not([tabindex="-1"])):not([disabled])'
    );
    (first ?? root.querySelector<HTMLElement>('.dialog-panel-close'))?.focus({ preventScroll: true });
  }, []);
  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="false"
      aria-label={title}
      className={`dialog-panel${className ? ` ${className}` : ''}`}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          onClose();
        }
      }}
    >
      <div className="dialog-panel-head">
        <span className="dialog-panel-title">{title}</span>
        {actions && <div className="dialog-panel-actions">{actions}</div>}
        <button type="button" className="dialog-panel-close" aria-label={closeLabel} title={closeLabel} onClick={onClose}>
          <span aria-hidden="true">×</span>
        </button>
      </div>
      <div className="dialog-panel-body">{children}</div>
    </div>
  );
};

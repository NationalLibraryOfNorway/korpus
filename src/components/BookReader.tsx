import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { UiStrings } from '../i18n';

/**
 * A large panel over the app with Tilereflow in it, opened on a book's page with the search hits
 * marked (its own share link). Tilereflow stays one code base, served from its own site; the panel
 * only frames it. Escape or × closes, and focus goes back to the button that opened it.
 */
export const BookReader: React.FC<{
  t: UiStrings;
  url: string;
  /** Tilereflow's link that puts the book on its reading list; opened in a new tab, since a framed page keeps its own storage. */
  addUrl?: string;
  title: string;
  onClose: () => void;
}> = ({ t, url, addUrl, title, onClose }) => {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      opener?.focus?.();
    };
  }, [onClose]);

  return createPortal(
    <div className="book-reader-backdrop" onClick={onClose}>
      <div
        className="book-reader"
        role="dialog"
        aria-modal="true"
        aria-label={t.bookReaderTitle(title)}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="book-reader-head">
          <strong className="book-reader-title">{title}</strong>
          {addUrl && (
            <a className="book-reader-own" href={addUrl} target="_blank" rel="noopener noreferrer" title={t.bookReaderAddTitle}>
              {t.bookReaderAdd}
            </a>
          )}
          <a className="book-reader-own" href={url} target="_blank" rel="noopener noreferrer">
            {t.bookReaderNewTab}
          </a>
          <button ref={closeRef} type="button" className="dialog-panel-close" aria-label={t.closeBtn} onClick={onClose}>
            ×
          </button>
        </div>
        <iframe className="book-reader-frame" src={url} title={t.bookReaderTitle(title)} />
      </div>
    </div>,
    document.body
  );
};

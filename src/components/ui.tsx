import { useEffect, useRef, type ReactNode } from 'react';
import { AlertCircle, ArrowRight, X } from 'lucide-react';
import { useLanguage } from '../i18n';

export function Modal({ title, close, children, className }: { title: string; close: () => void; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { t } = useLanguage();
  useEffect(() => { ref.current?.showModal(); }, []);
  return <dialog ref={ref} className={className} aria-label={title} onCancel={event => { event.preventDefault(); close(); }}>
    <div className="modal-head"><h2>{title}</h2><button className="icon-button" aria-label={t('close')} onClick={close}><X size={20}/></button></div>
    {children}
  </dialog>;
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="field"><span>{label}</span>{children}</label>;
}

export function Message({ error, children }: { error?: boolean; children: ReactNode }) {
  return <div className={error ? 'message error' : 'message'} role={error ? 'alert' : 'status'}>
    {error && <AlertCircle size={18}/>}<div>{children}</div>
  </div>;
}

export function CardLink({ icon, title, description, onClick, tourTarget }: { tourTarget?: string; icon: ReactNode; title: string; description: string; onClick: () => void }) {
  return <button data-tour={tourTarget} className="action-card" onClick={onClick}>
    <span className="card-icon">{icon}</span><span><strong>{title}</strong><small>{description}</small></span><ArrowRight className="arrow" size={17}/>
  </button>;
}

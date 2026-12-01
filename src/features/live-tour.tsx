import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowLeft, ArrowRight, Navigation, X } from 'lucide-react';
import { DekuImage } from '../components/deku';
import { useLanguage } from '../i18n';
import { liveSteps, tourScenes, type TourPage } from './live-tour-steps';
import type { Words } from './lessons';

const projectPages = new Set<TourPage>(['changes', 'history', 'branches', 'online']);
const inset = 12;
const gap = 28;

type Box = { left: number; top: number; width: number; height: number };
type Highlight = { box: Box; key: string; fallback?: Words };
type Size = { width: number; height: number };

const openProject: Words = [
  'Open a project with this button first. This control appears after the project opens.',
  'اول با دکمه‌ای که دِکو نشان می‌دهد یک پروژه باز کن. بعد دکمهٔ این مرحله روی صفحه ظاهر می‌شود.',
];
const trustProject: Words = [
  'Review this folder. Approve it here if you know and trust it. This control appears after the project loads.',
  'پوشه را بررسی کن. اگر آن را می‌شناسی و به آن اعتماد داری، از اینجا تأییدش کن. دکمهٔ این مرحله پس از بارگذاری ظاهر می‌شود.',
];

function visibleTarget(key: string) {
  return Array.from(document.querySelectorAll<HTMLElement>(`[data-tour="${key}"]`)).find(target => {
    const bounds = target.getBoundingClientRect();
    return bounds.width > 0 && bounds.height > 0 && getComputedStyle(target).visibility === 'visible';
  });
}

function findPlacement(target: Box | undefined, card: Size, viewport: Size) {
  const maxX = Math.max(inset, viewport.width - card.width - inset);
  const maxY = Math.max(inset, viewport.height - card.height - inset);
  const clamp = (value: number, max: number) => Math.max(inset, Math.min(max, value));
  if (!target) return { left: maxX, top: maxY };
  const right = target.left + target.width;
  const bottom = target.top + target.height;
  const centerX = target.left + target.width / 2;
  const centerY = target.top + target.height / 2;
  const x = clamp(centerX - card.width / 2, maxX);
  const y = clamp(centerY - card.height / 2, maxY);
  if (viewport.width - right >= card.width + gap + inset) return { left: right + gap, top: y };
  if (target.left >= card.width + gap + inset) return { left: target.left - card.width - gap, top: y };
  if (viewport.height - bottom >= card.height + gap + inset) return { left: x, top: bottom + gap };
  if (target.top >= card.height + gap + inset) return { left: x, top: target.top - card.height - gap };
  return { left: x, top: target.top > viewport.height - bottom ? inset : maxY };
}

function pointer(target: Box, card: Box) {
  const x = target.left + target.width / 2;
  const y = target.top + target.height / 2;
  const edgeX = Math.max(card.left, Math.min(card.left + card.width, x));
  const edgeY = Math.max(card.top, Math.min(card.top + card.height, y));
  const angle = Math.atan2(y - edgeY, x - edgeX);
  if (x === edgeX && y === edgeY) return undefined;
  const radius = Math.min(target.width / 2 / Math.abs(Math.cos(angle)), target.height / 2 / Math.abs(Math.sin(angle)));
  return { left: x - Math.cos(angle) * (radius + 15), top: y - Math.sin(angle) * (radius + 15),
    transform: `translate(-50%, -50%) rotate(${angle * 180 / Math.PI + 45}deg)` };
}

export function LiveTour({ page, paused, onNavigate, onClose }: {
  page: TourPage; paused: boolean; onNavigate: (page: TourPage) => void; onClose: () => void;
}) {
  const { fa, l, t } = useLanguage();
  const [index, setIndex] = useState(0);
  const [highlight, setHighlight] = useState<Highlight>();
  const [card, setCard] = useState<Size>({ width: 350, height: 300 });
  const [viewport, setViewport] = useState<Size>(() => ({ width: innerWidth, height: innerHeight }));
  const panel = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const titleId = useId();
  const step = liveSteps[index];
  const last = index === liveSteps.length - 1;
  const atPage = page === step.page;
  const Back = fa ? ArrowRight : ArrowLeft;
  const Next = fa ? ArrowLeft : ArrowRight;
  const numeral = new Intl.NumberFormat(fa ? 'fa' : 'en');
  const words = (copy: Words) => copy[fa ? 1 : 0];

  function go(next: number) {
    setHighlight(undefined);
    setIndex(next);
    if (page !== liveSteps[next].page) onNavigate(liveSteps[next].page);
  }

  useEffect(() => {
    if (paused) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose, paused]);

  useLayoutEffect(() => {
    if (paused) return;
    heading.current?.focus({ preventScroll: true });
  }, [index, paused]);

  useLayoutEffect(() => {
    const node = panel.current;
    if (!node) return;
    const measure = () => {
      const { width, height } = node.getBoundingClientRect();
      setCard(previous => previous.width === width && previous.height === height ? previous : { width, height });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [paused]);

  useLayoutEffect(() => {
    if (paused) return;
    const shell = document.querySelector('.shell');
    if (!shell) return;
    let frame = 0;
    let active: HTMLElement | undefined;
    const observer = new ResizeObserver(queue);
    observer.observe(shell);

    function update() {
      frame = 0;
      const { innerWidth: width, innerHeight: height } = window;
      setViewport(previous => previous.width === width && previous.height === height ? previous : { width, height });
      let key = step.target;
      let target = atPage ? visibleTarget(key) : undefined;
      let fallback: Words | undefined;
      if (!target && atPage) {
        const alternates = [
          ...(projectPages.has(step.page) ? [{ target: 'project-needed', text: openProject }, { target: 'project-trust', text: trustProject }] : []),
          ...(step.fallback ? [step.fallback] : []),
        ];
        for (const candidate of alternates) {
          target = visibleTarget(candidate.target);
          if (!target) continue;
          key = candidate.target;
          fallback = candidate.text;
          break;
        }
      }
      if (active !== target) {
        if (active) observer.unobserve(active);
        active = target;
        if (active) {
          active.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
          observer.observe(active);
        }
      }
      if (!target) { setHighlight(undefined); return; }

      const rect = target.getBoundingClientRect();
      const left = Math.max(3, rect.left - 5);
      const top = Math.max(3, rect.top - 5);
      const box = { left, top, width: Math.min(width - 3, rect.right + 5) - left, height: Math.min(height - 3, rect.bottom + 5) - top };
      if (box.width <= 0 || box.height <= 0) { setHighlight(undefined); return; }
      setHighlight(previous => previous?.key === key && previous.box.left === box.left && previous.box.top === box.top &&
        previous.box.width === box.width && previous.box.height === box.height ? previous : { box, key, fallback });
    }

    function queue() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const mutations = new MutationObserver(queue);
    mutations.observe(shell, { childList: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'], subtree: true });
    window.addEventListener('resize', queue);
    window.addEventListener('scroll', queue, true);
    update();
    return () => {
      observer.disconnect();
      mutations.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', queue);
      window.removeEventListener('scroll', queue, true);
    };
  }, [atPage, fa, paused, step]);

  if (paused) return null;
  const focus = atPage ? highlight : undefined;
  const position = findPlacement(focus?.box, card, viewport);
  const arrow = focus && pointer(focus.box, { ...position, ...card });
  const move = !atPage ? l('Show me the page', 'صفحه را نشان بده') :
    !focus ? l('This control appears when the page and project are ready.', 'وقتی صفحه و پروژه آماده شوند، دکمهٔ این مرحله ظاهر می‌شود.') : undefined;

  return <div className="live-tour">
    {focus && <div className="live-spotlight" data-tour-active={focus.key} style={focus.box} aria-hidden="true"/>}
    {arrow && <span className="live-pointer" style={arrow} aria-hidden="true"><Navigation size={29} fill="currentColor"/></span>}
    <aside className="live-card" role="dialog" aria-label={l('Interactive tour with Deku', 'تور زنده با دِکو')}
      aria-describedby={titleId} ref={panel} style={{ ...position, '--tour-progress': (index + 1) / liveSteps.length } as CSSProperties}>
      <header className="live-card-header">
        <DekuImage scene={tourScenes[step.page]} width={62} height={62}/>
        <div><strong>{l('Deku’s walkthrough', 'راهنمای قدم‌به‌قدم دِکو')}</strong>
          <span>{numeral.format(index + 1)} {l('of', 'از')} {numeral.format(liveSteps.length)} · {t(step.page)}</span></div>
        <button className="icon-button" aria-label={l('Close tour', 'بستن تور')} onClick={onClose}><X size={19}/></button>
      </header>
      <div className="live-card-body">
        <h2 id={titleId} tabIndex={-1} ref={heading}>{words(step.title)}</h2>
        <p>{words(step.instruction)}</p>
        {focus?.fallback && <p className="live-prerequisite">{words(focus.fallback)}</p>}
        {!focus && atPage && <p className="live-prerequisite">{move}</p>}
        {!atPage && <button onClick={() => onNavigate(step.page)}>{move}</button>}
      </div>
      <footer className="live-card-controls">
        <select value={index} aria-label={l('Jump to a tour step', 'رفتن به یک مرحلهٔ تور')} onChange={event => go(Number(event.target.value))}>
          {liveSteps.map((item, i) => <option key={item.target} value={i}>{numeral.format(i + 1)}. {words(item.title)}</option>)}
        </select>
        <div className="live-card-nav">
          <button className="text-button" onClick={onClose}>{l('Later', 'بعداً')}</button>
          <div>
            <button disabled={index === 0} onClick={() => go(index - 1)}><Back size={15}/>{l('Back', 'قبلی')}</button>
            <button className="primary" onClick={last ? onClose : () => go(index + 1)}>{last ? l('Finish tour', 'پایان تور') : l('Next', 'بعدی')}{!last && <Next size={15}/>}</button>
          </div>
        </div>
      </footer>
    </aside>
  </div>;
}

export function TourFormTip({ scene, children }: { scene: 'folder' | 'online'; children: React.ReactNode }) {
  return <p className="tour-form-tip"><DekuImage scene={scene} width={36} height={34}/><span>{children}</span></p>;
}

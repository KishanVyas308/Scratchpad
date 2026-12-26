import { useLocation, useNavigate } from 'react-router-dom';
import { useLayoutEffect } from 'react';
import { flushSync } from 'react-dom';
import { byId, rootId } from './catalogue';
import { SCENE_GRAPH, WorldSceneId } from '../transformer-world/sceneGraph';

const positions = new Map<string, { y: number; focus?: string }>();
let transition: ReturnType<typeof document.startViewTransition> | undefined;
export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export function resolve(search: string) {
  const p = new URLSearchParams(search);
  const chapter = p.get('chapter');
  const id = p.get('event');
  const node =
    p.get('node') ||
    (chapter === 'bpe'
      ? 'bpe-root'
      : chapter === 'rope'
        ? 'rope-root'
        : chapter === 'attention'
          ? 'masked-mha'
          : null);
  if ((id && !byId.has(id)) || (node && !Object.hasOwn(SCENE_GRAPH, node)) || (chapter && !node))
    return { invalid: true };
  const entry = byId.get(id || '');
  const scene = (node || (id === rootId && !p.has('story') ? 'transformer' : undefined)) as
    WorldSceneId | undefined;
  return { entry, scene };
}
export function useJourney() {
  const nav = useNavigate(),
    loc = useLocation(),
    p = new URLSearchParams(loc.search);
  const stack: string[] = loc.state?.trail || [];
  const tree =
    stack
      .slice()
      .reverse()
      .find((s) => {
        const route = resolve(s);
        return !route.invalid && !route.entry && !route.scene;
      }) ?? '';
  function go(search: string, back = false) {
    const focused = document.activeElement as HTMLElement;
    positions.set(loc.search, { y: scrollY, focus: focused?.id });
    const last = stack.lastIndexOf(search);
    const change = () => {
      if (back && last >= 0) {
        // History traversal is asynchronous. Wait for the destination before capturing it.
        return new Promise<void>((done) => {
          const finish = () => {
            window.removeEventListener('popstate', land);
            clearTimeout(timer);
            done();
          };
          const land = () => window.setTimeout(finish, 0);
          const timer = window.setTimeout(finish, 320);
          window.addEventListener('popstate', land, { once: true });
          nav(last - stack.length);
        });
      }
      nav(
        { pathname: '/explorer', search },
        { state: { trail: back ? [] : [...stack, loc.search] } },
      );
    };
    if (!document.startViewTransition || reduced()) {
      change();
      return;
    }
    transition?.skipTransition();
    const source = focused?.closest<HTMLElement>('[data-zoom],button');
    if (source) {
      const rect = source.getBoundingClientRect();
      document.documentElement.style.setProperty(
        '--point',
        rect.left + rect.width / 2 + 'px ' + (rect.top + rect.height / 2) + 'px',
      );
    }
    document.documentElement.dataset.direction = back ? 'out' : 'in';
    transition = document.startViewTransition(async () => {
      await flushSync(change);
    });
  }
  const update = (patch: Record<string, string>, push = false) => {
    const q = new URLSearchParams(p);
    for (const [key, val] of Object.entries(patch)) val ? q.set(key, val) : q.delete(key);
    const search = q.size ? '?' + q.toString() : '';
    if (push) go(search);
    else nav({ search }, { replace: true, state: loc.state });
  };
  return {
    go,
    p,
    update,
    stack,
    open: (id: string) => go('?event=' + id),
    home: () => go(tree, true),
    back: (fallback = '') => go(stack.at(-1) ?? fallback, true),
  };
}
export function useRestore() {
  const { search, state } = useLocation();
  const { entry, scene } = resolve(search);
  const p = new URLSearchParams(search);
  const view = [scene, entry?.id, p.get('block'), p.get('story'), p.get('lineage')].join('/');
  useLayoutEffect(() => {
    const old = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    return () => {
      history.scrollRestoration = old;
    };
  }, []);
  useLayoutEffect(() => {
    const snap = positions.get(search);
    window.scrollTo(0, snap?.y ?? 0);
    const focus = snap?.focus && document.getElementById(snap.focus);
    if (focus) focus.focus({ preventScroll: true });
    else document.querySelector<HTMLElement>('.journey')?.focus({ preventScroll: true });
    document.title = (entry?.title || scene || 'AI Innovation Tree') + ' · Scratchpad';
    return () => {
      document.title = 'Scratchpad';
    };
  }, [view, state?.trail?.length]);
}

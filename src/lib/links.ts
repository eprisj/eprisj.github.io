/* The neighbours of a piece: which ones stand under it, and which ones of the other edition go with it. The lists are
   made with the pages (scripts/generate-og-pages.mjs, scripts/related.mjs) – the app holds one edition at a time, so
   the pieces of the other come from this file together with their covers. No file (a local run, no connection):
   everything stands as it would without it. */
import { useEffect, useState } from 'react';
import { isDailySite } from '../data';

export interface Neighbour {
  /** title */ t: string;
  /** address */ u: string;
  /** section */ c?: string;
  /** cover */ i: string;
  /** focus of the cover */ f?: string;
}
/** What is on now in the city a piece is about: a page of Cassiopeia (scripts/on-view.mjs). */
export interface OnView { t: string; u: string }
export interface Links {
  near: Record<string, number[]>;
  across: Record<string, number[]>;
  pieces: Record<string, Neighbour>;
  topics?: Record<string, number[]>;
  now?: Record<string, OnView[]>;
  topicsNow?: Record<string, OnView[]>;
  reviews?: Record<string, number[]>;
}

let asked: Promise<Links | null> | null = null;
const ask = () => {
  asked ||= fetch(isDailySite() ? '/daily/links.json' : '/links.json')
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => (data && data.near && data.across && data.pieces ? data as Links : null))
    .catch(() => null);
  return asked;
};

/** The file, once some page needs it. */
export function useLinks(needed: boolean): Links | null {
  const [links, setLinks] = useState<Links | null>(null);
  useEffect(() => {
    if (!needed || links) return;
    let gone = false;
    ask().then((data) => { if (!gone && data) setLinks(data); });
    return () => { gone = true; };
  }, [needed, links]);
  return links;
}

export const piecesOf = (links: Links | null, ids?: number[]): Neighbour[] =>
  (links && ids ? ids.map((id) => links.pieces[id]).filter(Boolean) : []);

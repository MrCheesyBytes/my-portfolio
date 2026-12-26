'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { hero, person, stops } from '@/lib/content';
import { DEFAULT_RULES, RULES, type LogEvent, type RuleId } from '@/lib/rules';
import type { LabScene } from '@/lib/labScene';

const LABELS = [
  ['internet', 'The internet'],
  ['firewall', 'pfSense firewall'],
  ['dc', 'Domain controller'],
  ['workstations', 'Workstations'],
  ['splunk', 'Splunk'],
  ['app', 'Internal app'],
] as const;

interface LogLine extends LogEvent {
  id: number;
  time: string;
}

const clock = () => new Date().toLocaleTimeString('en-GB');

export default function Lab() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const labels = useRef(new Map<string, HTMLSpanElement>());
  const scene = useRef<LabScene | null>(null);

  const [rules, setRules] = useState(DEFAULT_RULES);
  const [changed, setChanged] = useState<RuleId | null>(null);
  const [paused, setPaused] = useState(false);
  const [log, setLog] = useState<LogLine[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');

  const toggle = useCallback((id: RuleId) => {
    setRules((r) => ({ ...r, [id]: !r[id] }));
    setChanged(id);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onScroll = () => {
      if (!copy.current) return;
      const mid = innerHeight / 2;
      const centres = [...copy.current.children].map((c) => {
        const r = c.getBoundingClientRect();
        return r.top + r.height / 2;
      });
      let p = 0;
      for (let i = 0; i < centres.length - 1; i++) {
        p += Math.min(1, Math.max(0, (mid - centres[i]) / (centres[i + 1] - centres[i])));
      }
      scene.current?.setProgress(p);
    };

    import('@/lib/labScene')
      .then(({ createLabScene }) => {
        if (cancelled || !canvas.current) return;
        let n = 0;
        scene.current = createLabScene({
          canvas: canvas.current,
          labels: [...labels.current].map(([key, el]) => ({ key, el })),
          rules: DEFAULT_RULES,
          paused: reducedMotion,
          reducedMotion,
          onToggle: toggle,
          onLog: (e) => setLog((l) => [{ ...e, id: n++, time: clock() }, ...l].slice(0, 4)),
        });
        if (reducedMotion) setPaused(true);
        setStatus('ready');
        onScroll();
      })
      .catch(() => !cancelled && setStatus('failed'));

    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    return () => {
      cancelled = true;
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
      scene.current?.dispose();
      scene.current = null;
    };
  }, [toggle]);

  useEffect(() => scene.current?.setRules(rules), [rules, status]);
  useEffect(() => scene.current?.setPaused(paused), [paused, status]);

  const info = RULES.find((r) => r.id === changed);
  const result = info
    ? rules[info.id] ? info.whenOn : info.whenOff
    : 'Everything is working and the login page is hidden from the internet.';

  return (
    <section className="lab" id="lab" data-status={status}>
      <div className="stage">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="labels" aria-hidden="true">
          {LABELS.map(([key, text]) => (
            <span
              key={key}
              ref={(el) => {
                if (el) labels.current.set(key, el);
                else labels.current.delete(key);
              }}
            >
              {text}
            </span>
          ))}
        </div>
      </div>

      <div className="lab-copy" ref={copy}>
        <div className="hero">
          <div className="hero-words">
            <h1>{person.name}</h1>
            <p>{hero}</p>
          </div>

          <div className="panel">
            <fieldset>
              <legend>Firewall rules</legend>
              {RULES.map((r) => (
                <label key={r.id} className="rule">
                  <span>
                    {r.name} <small>{r.detail}</small>
                  </span>
                  <input type="checkbox" role="switch" checked={rules[r.id]} onChange={() => toggle(r.id)} />
                </label>
              ))}
            </fieldset>
            <p className="result" role="status">{result}</p>
            {status !== 'failed' && (
              <>
                <div className="feed">
                  <h2>What Splunk sees</h2>
                  {log.length === 0 && <p>Waiting for the first log.</p>}
                  <ul data-stale={!rules.syslog}>
                    {log.map((l) => {
                      const r = RULES.find((x) => x.id === l.rule)!;
                      return (
                        <li key={l.id} data-passed={l.passed}>
                          <time>{l.time}</time> {l.passed ? r.passed : r.blocked}
                        </li>
                      );
                    })}
                  </ul>
                </div>
                <button type="button" className="pause" onClick={() => setPaused((p) => !p)}>
                  {paused ? 'Play traffic' : 'Pause traffic'}
                </button>
              </>
            )}
          </div>
        </div>

        {stops.map((s, i) => (
          <div className="stop" key={s.title}>
            <div className="stop-card">
              <h2>{s.title}</h2>
              <p>{s.body}</p>
              {i === 1 && changed && <p className="stop-result">{result}</p>}
              {i === stops.length - 1 && (
                <p><a href={person.labPost}>Read my write-up on LinkedIn</a></p>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

import { useEffect, useState } from 'react';
import mermaid from 'mermaid';

interface Props {
  chart: string;
  title?: string;
  isDark?: boolean;
}

export default function MermaidDiagram({ chart, title, isDark = false }: Props) {
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    async function renderChart() {
      try {
        setError('');
        mermaid.initialize({
          startOnLoad: false,
          theme: isDark ? 'dark' : 'neutral',
          securityLevel: 'loose',
          fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
        });
        const id = 'mmd_' + Math.random().toString(36).slice(2, 10);
        const result = await mermaid.render(id, chart);
        if (!cancelled) setSvg(result.svg);
      } catch (err) {
        if (!cancelled) setError('Diagram preview unavailable: ' + (err as Error).message);
      }
    }
    renderChart();
    return () => {
      cancelled = true;
    };
  }, [chart, isDark]);

  return (
    <div className="rounded-2xl border border-border bg-elevated/70 p-4 space-y-2.5 overflow-x-auto">
      {title && (
        <div className="text-xs font-semibold uppercase tracking-wider text-walnut">
          Visual Diagram — {title}
        </div>
      )}
      {error ? (
        <pre className="text-xs font-mono text-muted whitespace-pre-wrap">{chart}</pre>
      ) : (
        <div
          className="flex justify-center min-w-[280px] [&_svg]:max-w-full [&_svg]:h-auto"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      )}
    </div>
  );
}

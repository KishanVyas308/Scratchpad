import { useId } from 'react';

/** Two isometric stacks. The luminous bus between them carries encoder memory. */
export function Glyph({ mini = false }: { mini?: boolean }) {
  const id = 'stack' + useId().replaceAll(':', '');
  return (
    <svg viewBox="0 0 360 176" aria-hidden className={'stack-glyph' + (mini ? ' mini' : '')}>
      <defs>
        <linearGradient id={id} x2="100%" y2="80%">
          <stop stopColor="currentColor" stopOpacity=".45" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".04" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="currentColor" strokeWidth=".8">
        {[0, 1].map((i) => (
          <g
            key={i}
            style={{ color: i ? '#c8ff00' : '#6edee2' }}
            transform={'translate(' + (97 + i * 166) + ' 120)'}
          >
            <path d="M-87 0 0 -42 87 0 0 42Z" strokeDasharray="3 5" opacity=".5" />
            {[0, 1, 2, 3, 4, 5].map((j) => (
              <g key={j} transform={'translate(0 ' + -j * 15 + ')'}>
                <g className="stack-slab" style={{ animationDelay: 0.45 + j * 0.07 + 's' }}>
                  <path d="M-66 0 0 -30 66 0V6L0 36 -66 6Z" fill="#0d1311" />
                  <path d="M-66 0 0 -30 66 0 0 30Z" fill={'url(#' + id + ')'} />
                  <path d="M0 30v6M-55 8l20 9M52 9l6 -3" strokeWidth="2" />
                  {j === 5 &&
                    Array.from({ length: 7 }, (_, k) => (
                      <path
                        key={k}
                        opacity=".75"
                        d={`M${-58 + 8 * k} ${-3.6 - 3.6 * k}l66 30M${58 - 8 * k} ${-3.6 - 3.6 * k}l-66 30`}
                      />
                    ))}
                </g>
              </g>
            ))}
            <path d="M0 36v14" strokeDasharray="2 2" />
          </g>
        ))}
        {[0, 1, 2].map((j) => (
          <path
            strokeDasharray="4 3"
            className="bus"
            key={j}
            d={`M163 ${45 + j * 15} C186 ${45 + j * 15} 173 ${84 + j * 15} 197 ${84 + j * 15}`}
          />
        ))}
      </g>
    </svg>
  );
}

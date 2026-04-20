import { NavLink } from 'react-router-dom';

const LINKS = [
  { to: '/', label: 'HOME', code: '01' },
  { to: '/studio', label: 'STUDIO', code: '02' },
  { to: '/history', label: 'ARCHIVE', code: '03' },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 bg-ink/85 backdrop-blur-md border-b border-rule">
      <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between">
        <NavLink to="/" className="flex items-baseline gap-3 group">
          <div className="flex items-baseline">
            <span className="font-display text-[22px] leading-none tracking-[-0.02em] text-bone">
              DJMX
            </span>
            <span className="font-display text-[22px] leading-none tracking-[-0.02em] text-flash">
              //
            </span>
            <span className="font-display text-[22px] leading-none tracking-[-0.02em] text-bone">
              AI
            </span>
          </div>
          <span className="font-mono text-[9px] tracking-[0.2em] text-bone-mute uppercase">
            v.01 · beatmatch engine
          </span>
        </NavLink>

        <nav className="flex items-center gap-1">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `group relative px-3 py-2 flex items-baseline gap-1.5 font-mono text-[11px] tracking-[0.14em] uppercase transition ${
                  isActive ? 'text-bone' : 'text-bone-dim hover:text-bone'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={isActive ? 'text-flash' : 'text-bone-mute'}>
                    {link.code}
                  </span>
                  <span>{link.label}</span>
                  {isActive && (
                    <span className="absolute left-3 right-3 -bottom-[1px] h-[2px] bg-flash" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}

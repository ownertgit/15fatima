import type { AccessMode } from '../utils/access';

interface NavbarProps {
  honoreeName: string;
  accessMode: AccessMode;
}

export function Navbar({ honoreeName, accessMode }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#B58D46]/20 bg-[#FDF8F6]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-5 py-3.5 sm:px-8">
        <a
          href="#inicio"
          className="font-editorial text-2xl font-medium tracking-tight text-[#3A2628] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8A6526]"
        >
          {honoreeName}
        </a>

        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#6E5155]"
        >
          {accessMode === 'admin' ? (
            <>
              <a
                href="#panel-admin"
                className="whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-[#B58D46] hover:text-[#3A2628]"
              >
                Invitados
              </a>
              <a
                href="#tarjetas"
                className="whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-[#B58D46] hover:text-[#3A2628]"
              >
                Tarjetas
              </a>
              <a
                href="#galeria"
                className="whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-[#B58D46] hover:text-[#3A2628]"
              >
                Galería
              </a>
              <a
                href="#asistencia"
                className="whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-[#B58D46] hover:text-[#3A2628]"
              >
                Confirmaciones
              </a>
            </>
          ) : (
            <>
              <a
                href="#detalles"
                className="whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-[#B58D46] hover:text-[#3A2628]"
              >
                Detalles
              </a>
              {accessMode === 'public' && (
                <a
                  href="#tarjetas"
                  className="whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-[#B58D46] hover:text-[#3A2628]"
                >
                  Tarjetas
                </a>
              )}
              <a
                href="#galeria"
                className="whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-[#B58D46] hover:text-[#3A2628]"
              >
                Galería
              </a>
              <a
                href="#asistencia"
                className="whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-[#B58D46] hover:text-[#3A2628]"
              >
                Asistencia
              </a>
            </>
          )}
        </nav>

        <a
          href={accessMode === 'admin' ? '#panel-admin' : '#asistencia'}
          className="gold-btn rounded-full px-5 py-2 text-xs font-medium tracking-wide text-white shadow-sm whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6526]"
        >
          {accessMode === 'admin' ? 'Crear invitación' : 'Confirmar'}
        </a>
      </div>
    </header>
  );
}

import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AppProviders from './providers'
import AppRouter from './AppRouter'

afterEach(() => {
  vi.unstubAllGlobals()
})

function renderApp(initialPath = '/') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AppProviders>
        <AppRouter />
      </AppProviders>
    </MemoryRouter>,
  )
}

describe('AppRouter', () => {
  it('renders the home layout and translates its visible content', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockResolvedValue(
        new Response(JSON.stringify({ message: 'No active session.' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    renderApp()

    expect(
      await screen.findByRole('heading', { name: /barranquilla se vive/i }),
    ).toBeInTheDocument()
    expect(screen.getByText('Estamos preparando las categorías')).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /quéplan/i })).toHaveLength(2)
  })

  it('shows the component showcase on the development route', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockResolvedValue(
        new Response(JSON.stringify({ message: 'No active session.' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    renderApp('/dev/ui')

    expect(
      await screen.findByRole('heading', { name: 'Muestra de componentes UI' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Campos de formulario' })).toBeInTheDocument()
  })

  it('redirects protected routes to login and returns after authentication', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: 'No active session.' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            accessToken: 'access-token',
            tokenType: 'Bearer',
            expiresIn: 900,
            usuario: {
              id: 'user-id',
              nombre: 'Luis',
              email: 'luis@example.com',
              rol: 'usuario',
              nivel: 'nuevo-explorador',
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
    vi.stubGlobal('fetch', fetchMock)

    renderApp('/planes/nuevo')

    expect(
      await screen.findByRole('heading', { name: 'Iniciar sesión' }),
    ).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Correo electrónico'), {
      target: { value: 'luis@example.com' },
    })
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: 'password123' },
    })
    fireEvent.submit(screen.getByLabelText('Correo electrónico').closest('form')!)

    expect(
      await screen.findByRole('heading', { name: 'Crear un plan' }),
    ).toBeInTheDocument()
    expect(fetchMock.mock.calls[1][0]).toBe('/api/auth/login')
  })

  it('navigates a valid home search to the search route', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockResolvedValue(
        new Response(JSON.stringify({ message: 'No active session.' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    renderApp()

    const searchInput = within(screen.getByRole('main')).getByRole('textbox', {
      name: 'Buscar planes',
    })
    fireEvent.change(searchInput, { target: { value: 'planes en Riomar' } })
    fireEvent.submit(searchInput.closest('form')!)

    expect(
      await screen.findByRole('heading', { name: 'Buscar planes' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Búsqueda: planes en Riomar')).toBeInTheDocument()
  })

  it('denies the reports route to an authenticated non-admin user', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockResolvedValue(
        new Response(
          JSON.stringify({
            accessToken: 'access-token',
            tokenType: 'Bearer',
            expiresIn: 900,
            usuario: {
              id: 'user-id',
              nombre: 'Luis',
              email: 'luis@example.com',
              rol: 'usuario',
              nivel: 'nuevo-explorador',
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    )

    renderApp('/admin/reportes')

    expect(
      await screen.findByRole('heading', {
        name: 'No tienes permiso para ver esta página.',
      }),
    ).toBeInTheDocument()
  })

  it('renders a not-found page for unknown routes', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockResolvedValue(
        new Response(JSON.stringify({ message: 'No active session.' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    renderApp('/ruta-inexistente')

    expect(await screen.findByText('No encontramos esa página.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Volver al inicio' })).toBeInTheDocument()
  })
})

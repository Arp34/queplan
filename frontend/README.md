# Frontend

Aplicación React + TypeScript con Vite y Tailwind CSS 4.

## Desarrollo local

Requiere Node.js 24 y npm.

```bash
npm ci
npm run dev
```

Las peticiones relativas a `/api` usan el proxy de Vite. El destino predeterminado es
`http://localhost:3000`; se puede cambiar con `VITE_API_PROXY`.

Para ejecutarlo junto al backend en Docker, desde la raíz del repositorio:

```bash
cp .env.example .env
docker compose up frontend
```

El servicio usa `http://backend:3000` como destino del proxy.

## Comandos

```bash
npm run lint
npm run lint:fix
npm test
npm run build
```

## Estructura

- `src/app`: router, layout y providers.
- `src/features`: lógica por funcionalidad.
- `src/pages`: pantallas.
- `src/shared`: componentes, cliente HTTP, traducciones y estilos compartidos.

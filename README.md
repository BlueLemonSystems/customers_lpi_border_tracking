# LPI Border Tracking · Portal Customers

Portal para los **clientes** (contactos del catálogo Customers). Reemplaza `lpi_bodega_front_customers`
(Angular 12) con Angular 22 y el template Admina, conectado a la API CodeIgniter 4 (`api_lpi_border_tracking`).

Cada contacto entra con su usuario y contraseña (los del contacto en el catálogo) y solo ve los
**embarques de su cliente**: la API filtra por el token, no por lo que mande el navegador.

## Requisitos
- Node 24 (`nvm use 24`)
- API corriendo en `http://localhost:8080` (`php spark serve --port 8080`), con `http://localhost:4201` en `cors.allowedOrigins`.

## Desarrollo
```bash
npm ci
npm start          # http://localhost:4201
npm run build      # dist/
npm test
```
La URL de la API está en `src/environments/`.

## Pantallas (mismo menú que el portal anterior)
- **Login**: `POST /AuthClientes/login` con `email` (usuario del contacto) y `password`. Sesión de 8 horas.
- **Home**: dashboard de sus embarques (tarjetas, gráficas y últimos embarques) con filtros por fechas y número de embarque.
- **Shipments**: embarques pendientes (les falta algún campo por capturar), con búsqueda y paginación.
- **Shipment Historical**: embarques completados, con búsqueda, rango de fechas y paginación.
- **Documents**: en cada embarque, modal de solo lectura con sus documentos; el nombre abre el archivo.

## Mismo código en los cuatro portales
Customers, Carriers, Shippers y Consignatarios comparten el código; solo cambia `src/app/portal.config.ts`
(portal, ruta de login, nombres), el nombre del proyecto y el puerto (`angular.json`).

La lista de embarques muestra los **Comentarios del Administrador** en la última columna, como solo lectura.

### ¿Olvidaste tu contraseña?

Enlace en el login a `forgot-password` (pide el correo) y `reset-password?token=…` (el enlace del correo, para crear la contraseña nueva). Usa `core/auth/password-reset.service.ts`. El flujo y la seguridad están explicados en `docs/RESTABLECER_CONTRASENA.md` del API.

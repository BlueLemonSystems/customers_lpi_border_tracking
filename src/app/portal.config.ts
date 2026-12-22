/**
 * Portal de este frontend. Es lo único que cambia entre los portales de
 * Customers, Carriers, Shippers y Consignatarios (mismo código, distinto login y entidad).
 */
export const PORTAL = {
  /** Portal en la API (token data.portal). */
  key: 'customers',
  /** Login en la API: POST {loginPath}/login (AuthClientes como en el proyecto anterior). */
  loginPath: 'AuthClientes',
  /** Nombre que se muestra en el login y el menú. */
  name: 'Customers',
  /** Etiqueta de la entidad del usuario (navbar, dashboard). */
  entityLabel: 'Customer',
  /** Top del dashboard que no aplica porque siempre sería la propia entidad. */
  hideTop: 'customers' as 'customers' | 'carriers' | null,
} as const;

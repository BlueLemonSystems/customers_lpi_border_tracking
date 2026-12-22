export interface LoginRequest {
  /** Usuario del contacto (cusconUser, carconUser, …). */
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  owlpl: string;
}

export interface MenuItem {
  path: string;
  title: string;
  icon: string;
  class: string;
  label: string;
  labelClass: string;
  extralink: boolean;
  submenu: MenuItem[];
}

/** Payload del token principal (lpl) de un portal. */
export interface TokenPayload {
  iat: number;
  exp: number;
  data: {
    /** customers | carriers | shippers | consignatarios */
    portal: string;
    /** Id del contacto que inició sesión. */
    conid: number;
    /** Id de la entidad (cusid, carid, shiid o cnsid). */
    entid: number;
    name: string;
    email: string;
    /** Nombre de la entidad (cliente, carrier, …). */
    entity: string;
    /** Customer, Carrier, Shipper o Consignatario. */
    type: string;
  };
}

/** Payload del token del menú (owlpl). */
export interface PermissionsPayload {
  iat: number;
  exp: number;
  menu: MenuItem[];
}

/** Formato de respuesta de la API: { status, code, current_time, message, data }. */
export interface ApiResponse<T = unknown> {
  status: 'success' | 'fail' | 'error';
  /** x001 éxito · x002 rechazo · x003 credenciales inválidas */
  code: 'x001' | 'x002' | 'x003';
  current_time: string;
  message: string;
  data: T;
}

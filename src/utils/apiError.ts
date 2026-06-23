interface ApiErrorResponse {
  response?: {
    data?: {
      message?: string;
    };
  };
}

export const handleApiError = (error: unknown): string => {
  const message = (error as ApiErrorResponse)?.response?.data?.message;

  if (message === "Forbidden") {
    return "No tienes permisos para realizar esta acción";
  }

  if (message === "Unauthorized") {
    return "Sesión expirada. Inicia sesión nuevamente";
  }

  if (message === "Bad Request") {
    return "Datos inválidos. Verifica la información";
  }

  if (!message) {
    return "Error de conexión con el servidor";
  }

  return message;
};

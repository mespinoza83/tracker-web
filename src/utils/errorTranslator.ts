export const translateError = (message: string): string => {
  if (!message) return "Error inesperado";

  const msg = message.toLowerCase();

  if (msg.includes("email") && msg.includes("invalid")) {
    return "El correo electrónico no es válido";
  }

  if (msg.includes("too small")) {
    return "Debe tener al menos 8 caracteres";
  }

  if (msg.includes("required")) {
    return "Este campo es obligatorio";
  }

  return "Valor inválido";
};

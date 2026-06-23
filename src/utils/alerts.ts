import Swal from "sweetalert2";

// SUCCESS
export const showSuccess = (message: string) => {
  Swal.fire({
    position: "top-end",
    icon: "success",
    title: message,
    showConfirmButton: false,
    timer: 1500,
    width: "320px",
    toast: true,
  });
};

// ERROR
export const showError = (message: string) => {
  Swal.fire({
    position: "top-end",
    icon: "error",
    title: message,
    showConfirmButton: false,
    timer: 2000,
    width: "320px",
    toast: true,
  });
};

// CONFIRM DELETE
export const confirmDelete = async () => {
  return Swal.fire({
    title: "¿Eliminar usuario?",
    text: "Esta acción no se puede deshacer",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#ef4444",
    cancelButtonColor: "#64748b",
    confirmButtonText: "Sí, eliminar",
    cancelButtonText: "Cancelar",
    width: "350px",
  });
};

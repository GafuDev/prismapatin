import Swal from "sweetalert2";

const swalStyle = {
  confirmButton: "px-6 py-2 rounded-xl bg-[var(--brand-primary)] text-white font-bold",
};

export async function showIOSInstallInstructions(): Promise<void> {
  await Swal.fire({
    title: "Instalar en iPhone",
    html: `<div style="text-align:left;font-size:14px;line-height:1.6;">
      <ol style="padding-left:20px;">
        <li>Toca <strong>Compartir</strong> en Safari.</li>
        <li>Toca <strong>"Añadir a pantalla de inicio"</strong>.</li>
        <li>Toca <strong>"Añadir"</strong>.</li>
      </ol></div>`,
    icon: "info",
    confirmButtonText: "Entendido",
    customClass: swalStyle,
    buttonsStyling: false,
  });
}

export async function showAndroidInstallInstructions(): Promise<void> {
  await Swal.fire({
    title: "Instalar en Android",
    html: `<div style="text-align:left;font-size:14px;line-height:1.6;">
      <ol style="padding-left:20px;">
        <li>Abre el menú (⋮) en Chrome.</li>
        <li>Toca <strong>"Instalar app"</strong>.</li>
      </ol></div>`,
    icon: "info",
    confirmButtonText: "Entendido",
    customClass: swalStyle,
    buttonsStyling: false,
  });
}

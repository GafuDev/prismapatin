#!/usr/bin/env bash
# ==============================================================================
# setup-staging.sh — Setup inicial e idempotente de VPS Staging (Hetzner Ubuntu)
# ==============================================================================

set -euo pipefail

DEPLOY_USER="deploy"
DEPLOY_DIR="/opt/patinaje-staging"

# Verifica privilegios de superusuario
check_root() {
  if [ "$(id -u)" -ne 0 ]; then
    echo "ERROR: Este script debe ejecutarse como root o con sudo." >&2
    exit 1
  fi
}

# Actualiza lista de paquetes base
update_system() {
  echo "==> Actualizando paquetes del sistema..."
  apt-get update -y
  apt-get install -y --no-install-recommends \
    ca-certificates curl gnupg lsb-release ufw fail2ban git
}

# Instala Docker CE y Compose plugin de forma idempotente
install_docker() {
  if command -v docker >/dev/null 2>&1; then
    echo "==> Docker ya se encuentra instalado. Saltando instalación..."
    return 0
  fi
  echo "==> Instalando Docker CE oficial..."
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg
  chmod a+r /etc/apt/keyrings/docker.gpg
  echo \
    "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
    $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null
  apt-get update -y
  apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
  systemctl enable --now docker
}

# Crea usuario deploy con acceso al socket docker
setup_deploy_user() {
  if id "$DEPLOY_USER" >/dev/null 2>&1; then
    echo "==> Usuario $DEPLOY_USER ya existe."
  else
    echo "==> Creando usuario $DEPLOY_USER..."
    useradd -m -s /bin/bash "$DEPLOY_USER"
  fi
  usermod -aG docker "$DEPLOY_USER"
  mkdir -p "/home/$DEPLOY_USER/.ssh"
  if [ -f /root/.ssh/authorized_keys ]; then
    cp /root/.ssh/authorized_keys "/home/$DEPLOY_USER/.ssh/authorized_keys"
  fi
  chown -R "$DEPLOY_USER:$DEPLOY_USER" "/home/$DEPLOY_USER/.ssh"
  chmod 700 "/home/$DEPLOY_USER/.ssh"
  chmod 600 "/home/$DEPLOY_USER/.ssh/authorized_keys" 2>/dev/null || true
}

# Configura reglas básicas de firewall UFW
configure_ufw() {
  echo "==> Configurando firewall UFW..."
  ufw --force reset
  ufw default deny incoming
  ufw default allow outgoing
  ufw allow 22/tcp comment 'SSH'
  ufw allow 80/tcp comment 'HTTP'
  ufw allow 443/tcp comment 'HTTPS'
  ufw --force enable
}

# Prepara el directorio de despliegue con permisos correctos
setup_deploy_directory() {
  echo "==> Configurando directorio $DEPLOY_DIR..."
  mkdir -p "$DEPLOY_DIR"
  chown -R "$DEPLOY_USER:$DEPLOY_USER" "$DEPLOY_DIR"
  chmod 775 "$DEPLOY_DIR"
}

# Flujo principal de ejecución
main() {
  check_root
  update_system
  install_docker
  setup_deploy_user
  configure_ufw
  setup_deploy_directory
  echo "==> ¡Setup de VPS Staging completado exitosamente!"
  echo "==> Directorio listo en: $DEPLOY_DIR"
}

main "$@"


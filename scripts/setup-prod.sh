#!/usr/bin/env bash
# ==============================================================================
# setup-prod.sh — Setup inicial e idempotente del VPS Productivo (Hetzner Ubuntu)
# ==============================================================================

set -euo pipefail

DEPLOY_USER="deploy"
DEPLOY_DIR="/opt/patinaje-prod"

# Verificar que prod.env existe antes de arrancar
if [ ! -f /opt/patinaje-prod/prod.env ]; then
  echo "❌ ERROR: /opt/patinaje-prod/prod.env no existe."
  echo "Copia prod.env.example y completa los valores antes de continuar."
  exit 1
fi

# Verifica privilegios de superusuario
check_root() {
  if [ "$(id -u)" -ne 0 ]; then
    echo "ERROR: Este script debe ejecutarse como root o con sudo." >&2
    exit 1
  fi
}

# Actualiza paquetes base del sistema operativo
update_system() {
  echo "==> Actualizando paquetes del sistema..."
  apt-get update -y
  apt-get install -y --no-install-recommends \
    ca-certificates curl gnupg lsb-release ufw fail2ban git
}

# Instala Docker CE y Compose plugin de forma idempotente
install_docker() {
  if command -v docker >/dev/null 2>&1; then
    echo "==> Docker ya se encuentra instalado. Saltando..."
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

# Configura fail2ban para protección ante fuerza bruta SSH
configure_fail2ban() {
  echo "==> Configurando Fail2ban..."
  systemctl enable --now fail2ban
  if [ ! -f /etc/fail2ban/jail.local ]; then
    cat <<'EOF' > /etc/fail2ban/jail.local
[sshd]
enabled = true
port = 22
maxretry = 5
bantime = 3600
findtime = 600
EOF
    systemctl restart fail2ban
  fi
}

# Aplica parámetros de hardening del kernel
apply_sysctl_hardening() {
  echo "==> Aplicando hardening de red en sysctl..."
  cat <<'EOF' > /etc/sysctl.d/99-patinaje-hardening.conf
net.ipv4.conf.all.rp_filter = 1
net.ipv4.conf.default.rp_filter = 1
net.ipv4.tcp_syncookies = 1
net.ipv4.icmp_echo_ignore_broadcasts = 1
EOF
  sysctl --system >/dev/null 2>&1 || true
}

# Prepara el directorio de despliegue con permisos correctos
setup_deploy_directory() {
  echo "==> Configurando directorio $DEPLOY_DIR..."
  mkdir -p "$DEPLOY_DIR"
  chown -R "$DEPLOY_USER:$DEPLOY_USER" "$DEPLOY_DIR"
  chmod 750 "$DEPLOY_DIR"
  if [ -f "$DEPLOY_DIR/prod.env" ]; then
    chown "$DEPLOY_USER:$DEPLOY_USER" "$DEPLOY_DIR/prod.env"
    chmod 600 "$DEPLOY_DIR/prod.env"
  fi
}

# Flujo principal de ejecución
main() {
  check_root
  update_system
  install_docker
  setup_deploy_user
  configure_ufw
  configure_fail2ban
  apply_sysctl_hardening
  setup_deploy_directory
  echo "==> ¡Setup de VPS Producción completado exitosamente!"
  echo "==> Directorio listo en: $DEPLOY_DIR"
}

main "$@"


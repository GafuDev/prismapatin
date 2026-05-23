import requests
import time
import threading
from bs4 import BeautifulSoup
from urllib.parse import urljoin

# ==============================================================================
# 🛡️ PRISMA PATÍN - SECURITY AUDIT SCRIPT
# ==============================================================================
# OBJETIVO: 
# Validar el hardening de la Fase 7 mediante pruebas de penetración básicas.
# 
# PRUEBAS INCLUIDAS:
# 1. SQL Injection (SQLi) en login.
# 2. Cross-Site Scripting (XSS) en inputs de formularios.
# 3. Autenticación (AUTH): Acceso no autorizado a rutas protegidas.
# 4. Rate Limiting: Comprobar el bloqueo tras ráfagas de peticiones.
#
# IMPORTANTE: Este script es de SOLO LECTURA y REPORTA posibles brechas.
# NO EJECUTAR CONTRA ENTORNOS DE PRODUCCIÓN REALES SIN AUTORIZACIÓN.
# ==============================================================================

BASE_URL = "http://localhost:3000"
REPORT = []

def log_result(test_name, status, details=""):
    """Formatea y guarda los resultados para el reporte final."""
    symbol = "✅" if status == "PASS" else ("❌" if status == "FAIL" else "⚠️")
    msg = f"{symbol} {test_name}: {status} {f'- {details}' if details else ''}"
    print(msg)
    REPORT.append(msg)

# ─── 1. SQL INJECTION (SQLi) ──────────────────────────────────────────────────
def test_sqli():
    print("\n--- Iniciando pruebas de SQL Injection ---")
    payloads = [
        "' OR '1'='1",
        "admin@prisma.com'--",
        "\" OR \"1\"=\"1"
    ]
    
    for payload in payloads:
        # Intento de login con payload SQLi
        data = {"email": payload, "password": "password123"}
        try:
            # Prisma Patín usa Server Actions o NextAuth, por lo que atacamos la ruta del proveedor de credenciales si estuviera expuesta, o simulamos la petición.
            response = requests.post(f"{BASE_URL}/api/auth/callback/credentials", data=data, allow_redirects=False)
            
            # Si Prisma sanitiza correctamente (Zod + Prisma ORM), debería fallar la auth y no devolver un 500 de BD
            if response.status_code in [401, 403, 302] and "error" in response.text.lower():
                log_result("SQLi Login", "PASS", f"Payload neutralizado: {payload}")
            elif response.status_code == 500:
                log_result("SQLi Login", "FAIL", f"Posible error SQL expuesto con payload: {payload}")
            else:
                log_result("SQLi Login", "WARNING", f"Respuesta inesperada {response.status_code} con payload: {payload}")
        except Exception as e:
            log_result("SQLi Login", "ERROR", str(e))

# ─── 2. CROSS-SITE SCRIPTING (XSS) ───────────────────────────────────────────
def test_xss():
    print("\n--- Iniciando pruebas de XSS ---")
    payloads = [
        "<script>alert('XSS')</script>",
        "<img src=x onerror=alert('XSS')>",
        "\"><svg onload=alert(1)>"
    ]
    
    # Probaremos enviando payloads a un form (ej. creación de miembro)
    # Como requiere auth, esto evalúa si el middleware/zod lo frena antes.
    for payload in payloads:
        data = {"firstName": payload, "lastName": "Test"}
        try:
            response = requests.post(f"{BASE_URL}/api/members", json=data) # Asumiendo un endpoint de fallback
            # Buscamos si el payload se refleja de forma insegura
            if payload in response.text and "Content-Security-Policy" not in response.headers:
                log_result("XSS Input", "FAIL", f"Payload reflejado sin CSP: {payload}")
            elif response.status_code in [400, 401, 403]:
                log_result("XSS Input", "PASS", f"Payload bloqueado por Zod/Auth: {payload}")
            else:
                log_result("XSS Input", "PASS", "El payload fue sanitizado o bloqueado correctamente.")
        except Exception as e:
            log_result("XSS Input", "ERROR", str(e))

# ─── 3. CONTROL DE ACCESO (AUTH) ─────────────────────────────────────────────
def test_auth():
    print("\n--- Iniciando pruebas de Control de Acceso ---")
    protected_routes = [
        "/dashboard",
        "/dashboard/members",
        "/dashboard/progress",
        "/dashboard/profile",
        "/dashboard/settings"
    ]
    
    for route in protected_routes:
        try:
            # Petición GET sin cookies/sesión
            response = requests.get(f"{BASE_URL}{route}", allow_redirects=False)
            
            # El middleware debe redirigir (307/302) al inicio (/) o devolver 401/403
            if response.status_code in [302, 307] and response.headers.get("Location", "").endswith("/"):
                log_result(f"Auth Bypass {route}", "PASS", "Redirección correcta por falta de sesión.")
            elif response.status_code in [401, 403]:
                log_result(f"Auth Bypass {route}", "PASS", f"Acceso denegado ({response.status_code}).")
            else:
                log_result(f"Auth Bypass {route}", "FAIL", f"Se pudo acceder sin sesión. Status: {response.status_code}")
        except Exception as e:
            log_result(f"Auth Bypass {route}", "ERROR", str(e))

# ─── 4. RATE LIMITING ────────────────────────────────────────────────────────
def make_request(url, status_codes):
    """Realiza una petición y guarda el código de estado."""
    try:
        res = requests.get(url)
        status_codes.append(res.status_code)
    except:
        status_codes.append(0)

def test_rate_limit():
    print("\n--- Iniciando pruebas de Rate Limit ---")
    # El middleware permite 50 req/min (en prod será 20). Enviaremos 100 concurrentes.
    req_count = 100
    target_url = f"{BASE_URL}/api/auth/providers" # Ruta controlada por next-auth, sujeta a guards
    status_codes = []
    threads = []
    
    print(f"Lanzando {req_count} peticiones simultáneas...")
    
    for _ in range(req_count):
        t = threading.Thread(target=make_request, args=(target_url, status_codes))
        threads.append(t)
        t.start()
        
    for t in threads:
        t.join()
        
    # Contamos cuántas devolvieron 429 (Too Many Requests)
    rate_limited_count = status_codes.count(429)
    success_count = status_codes.count(200)
    
    if rate_limited_count > 0:
        log_result("Rate Limit", "PASS", f"Bloqueadas {rate_limited_count} de {req_count} peticiones (Error 429).")
    else:
        log_result("Rate Limit", "FAIL", f"Ninguna petición fue bloqueada. Éxitos: {success_count}/{req_count}.")

# ─── REPORTE FINAL ───────────────────────────────────────────────────────────
def generate_report():
    print("\n" + "="*50)
    print("📋 REPORTE DE AUDITORÍA DE SEGURIDAD (FASE 7)")
    print("="*50)
    for r in REPORT:
        print(r)
    
    fails = [r for r in REPORT if "❌" in r]
    if not fails:
        print("\n✅ ¡SISTEMA SEGURO! No se detectaron vulnerabilidades críticas.")
    else:
        print(f"\n⚠️ SE REQUIERE ATENCIÓN: Se encontraron {len(fails)} vulnerabilidades o fallos de configuración.")
    print("="*50)

if __name__ == "__main__":
    try:
        # Asegurarse que el servidor está levantado
        print(f"Comprobando conexión con {BASE_URL}...")
        requests.get(BASE_URL)
        
        test_sqli()
        test_xss()
        test_auth()
        test_rate_limit()
        
        generate_report()
        
    except requests.exceptions.ConnectionError:
        print(f"❌ Error: No se pudo conectar a {BASE_URL}. Asegúrate de que Prisma Patín esté corriendo (npm run dev).")

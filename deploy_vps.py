import os
import sys
import paramiko
from pathlib import Path

VPS_HOST = os.environ.get("URBANTRACK_VPS_HOST", "31.97.147.114")
VPS_USER = os.environ.get("URBANTRACK_VPS_USER", "root")


def log(msg):
    print(f"[DEPLOY] {msg}", flush=True)

def run_ssh(ssh, cmd):
    stdin, stdout, stderr = ssh.exec_command(cmd)
    exit_status = stdout.channel.recv_exit_status()
    out = stdout.read().decode().strip()
    err = stderr.read().decode().strip()
    if exit_status != 0:
        log(f"WARNING: cmd '{cmd}' exited with {exit_status}")
        if err:
            log(f"STDERR: {err}")
    return out, err, exit_status

def sftp_upload_dir(sftp, local_dir, remote_dir):
    local_path = Path(local_dir)
    for root, dirs, files in os.walk(local_path):
        rel_path = Path(root).relative_to(local_path)
        cur_remote_dir = str(Path(remote_dir) / rel_path).replace('\\', '/')
        try:
            sftp.mkdir(cur_remote_dir)
        except IOError:
            pass
        for f in files:
            local_file = os.path.join(root, f)
            remote_file = f"{cur_remote_dir}/{f}"
            sftp.put(local_file, remote_file)

def main():
    log(f"Connecting to {VPS_HOST} as {VPS_USER}...")
    ssh = paramiko.SSHClient()
    ssh.load_system_host_keys()
    ssh.set_missing_host_key_policy(paramiko.RejectPolicy())
    ssh.connect(VPS_HOST, username=VPS_USER, password=os.environ.get("URBANTRACK_VPS_PASSWORD"), timeout=15)
    sftp = ssh.open_sftp()
    log("Connected successfully!")

    # 1. Open ports in UFW firewall
    log("Opening ports 8080, 8081, 8082, 8083 in UFW...")
    run_ssh(ssh, "ufw allow 8080/tcp && ufw allow 8081/tcp && ufw allow 8082/tcp && ufw allow 8083/tcp")

    # 2. Upload latest frontend build
    log("Uploading latest built frontend (dist/) to /var/www/urbantrack/...")
    if os.path.exists("dist"):
        sftp_upload_dir(sftp, "dist", "/var/www/urbantrack")
        log("Frontend uploaded successfully!")

    # 3. Configure Multi-Port Nginx Virtual Hosts
    log("Configuring Nginx with 4 dedicated ports (8080: Portal, 8081: Passageiro, 8082: Motorista, 8083: Administração)...")
    nginx_conf = """# ============================================================
# URBANTRACK MANAUS - ARQUITETURA MULTI-SISTEMAS DISTRIBUÍDOS
# ============================================================

# SISTEMA 01: PORTAL INSTITUCIONAL (PORTA 8080)
server {
    listen 8080;
    listen [::]:8080;
    server_name _;

    root /var/www/urbantrack;
    index index.html;
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml image/svg+xml;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/fleet {
        proxy_pass http://127.0.0.1:8000/positions;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_read_timeout 5s;
    }

    location /api/positions {
        proxy_pass http://127.0.0.1:8001/positions;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_read_timeout 5s;
    }

    location /api/alerts {
        proxy_pass http://127.0.0.1:8001/alerts;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_read_timeout 5s;
    }

    location /api/occurrences {
        proxy_pass http://127.0.0.1:8001/alerts;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /health {
        proxy_pass http://127.0.0.1:8000/health;
        proxy_set_header Host $host;
    }
}

# SISTEMA 02: APP DO PASSAGEIRO / USUÁRIO (PORTA 8081)
server {
    listen 8081;
    listen [::]:8081;
    server_name _;

    root /var/www/urbantrack;
    index index.html;
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml image/svg+xml;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/fleet {
        proxy_pass http://127.0.0.1:8000/positions;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_read_timeout 5s;
    }

    location /api/positions {
        proxy_pass http://127.0.0.1:8001/positions;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_read_timeout 5s;
    }

    location /api/alerts {
        proxy_pass http://127.0.0.1:8001/alerts;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_read_timeout 5s;
    }

    location /health {
        proxy_pass http://127.0.0.1:8000/health;
        proxy_set_header Host $host;
    }
}

# SISTEMA 03: COCKPIT OPERACIONAL DO MOTORISTA (PORTA 8082)
server {
    listen 8082;
    listen [::]:8082;
    server_name _;

    root /var/www/urbantrack;
    index index.html;
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml image/svg+xml;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/fleet {
        proxy_pass http://127.0.0.1:8000/positions;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_read_timeout 5s;
    }

    location /api/positions {
        proxy_pass http://127.0.0.1:8001/positions;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_read_timeout 5s;
    }

    location /api/alerts {
        proxy_pass http://127.0.0.1:8001/alerts;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_read_timeout 5s;
    }

    location /api/occurrences {
        proxy_pass http://127.0.0.1:8001/alerts;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /health {
        proxy_pass http://127.0.0.1:8000/health;
        proxy_set_header Host $host;
    }
}

# SISTEMA 04: CENTRAL DE OPERAÇÕES & DIGITAL TWIN 3D (PORTA 8083)
server {
    listen 8083;
    listen [::]:8083;
    server_name _;

    root /var/www/urbantrack;
    index index.html;
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml image/svg+xml;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/fleet {
        proxy_pass http://127.0.0.1:8000/positions;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_read_timeout 5s;
    }

    location /api/positions {
        proxy_pass http://127.0.0.1:8001/positions;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_read_timeout 5s;
    }

    location /api/alerts {
        proxy_pass http://127.0.0.1:8001/alerts;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_read_timeout 5s;
    }

    location /api/occurrences {
        proxy_pass http://127.0.0.1:8001/alerts;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /health {
        proxy_pass http://127.0.0.1:8000/health;
        proxy_set_header Host $host;
    }
}
"""
    with sftp.file("/etc/nginx/sites-available/urbantrack", "w") as f:
        f.write(nginx_conf)

    test_out, test_err, code = run_ssh(ssh, "nginx -t")
    if code != 0:
        log(f"NGINX CONFIG ERROR: {test_err}")
    else:
        log("Nginx configuration syntax OK!")
        run_ssh(ssh, "systemctl reload nginx")
        log("Nginx reloaded successfully!")

    # 4. Check services
    run_ssh(ssh, "systemctl restart transport-tracker@ingest transport-tracker@query transport-tracker-sim")
    out, _, _ = run_ssh(ssh, "systemctl is-active transport-tracker@ingest transport-tracker@query transport-tracker-sim nginx")
    log(f"Services active states:\n{out}")

    sftp.close()
    ssh.close()
    log("=== MULTI-PORT DEPLOYMENT COMPLETE! ===")

if __name__ == "__main__":
    main()

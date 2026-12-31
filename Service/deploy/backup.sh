#!/bin/bash
set -euo pipefail
umask 077
cd /opt/doemet/backups
export LD_LIBRARY_PATH=/opt/doemet/runtime/mysql/usr/lib64
name="admin_v2_prod-$(date -u +%Y%m%dT%H%M%SZ).sql.gz"
trap 'rm -f -- "$name.part"' EXIT
/opt/doemet/runtime/mysql/usr/bin/mysqldump --defaults-file=/etc/doemet/mysql-admin.cnf \
    --single-transaction --no-tablespaces --set-gtid-purged=OFF --hex-blob \
    --databases admin_v2_prod | gzip -1 > "$name.part"
gzip -t "$name.part"
mv "$name.part" "$name"
# 仅在新备份完整生成后清理本任务超过两周的旧副本。
find . -maxdepth 1 -type f -name 'admin_v2_prod-????????T??????Z.sql.gz' -mtime +14 -delete

-- 旧库增量更新。首次开放时间只写一次，历史私有发言仍保留给原账号。
SET @upgrade = IF(EXISTS(
  SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE()
    AND table_name='doemet_live_chat' AND column_name='public_since'
), 'DO 0', 'ALTER TABLE doemet_live_chat ADD COLUMN public_since DATETIME(3) NULL');
PREPARE add_column FROM @upgrade;
EXECUTE add_column;
DEALLOCATE PREPARE add_column;

UPDATE doemet_live_chat c
JOIN App a ON a.id=c.app_id AND a.publicId='83293368'
JOIN User u ON u.appId=c.app_id AND u.id=c.host_id
SET c.public_since=NOW(3)
WHERE c.sample_for IS NOT NULL AND c.public_since IS NULL AND c.request_id LIKE 'handoff:room:%'
  AND u.externalId LIKE 'handoff:%' AND u.attributes->>'$.handoff'='true'
  AND u.attributes->>'$.fixture'='true' AND u.status='active' AND u.deleted_at IS NULL
  AND NOT EXISTS (SELECT 1 FROM Identity i WHERE i.appId=u.appId AND i.userId=u.id);

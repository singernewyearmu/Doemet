-- 保留已有房间。只有真实视频暂离时才设置截止时间。
SET @upgrade = IF(EXISTS(
  SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE()
    AND table_name='doemet_live_chat' AND column_name='offline_until'
), 'DO 0', 'ALTER TABLE doemet_live_chat ADD COLUMN offline_until DATETIME(3) NULL');
PREPARE add_column FROM @upgrade;
EXECUTE add_column;
DEALLOCATE PREPARE add_column;

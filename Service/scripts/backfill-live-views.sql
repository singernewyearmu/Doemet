-- 在首次启用浏览统计前运行。原成员表仅保留每位观众最后一次进房，不能据此推算更早的次数。
INSERT INTO doemet_live_views (room_id, visit_key)
SELECT m.room_id, SHA2(CONCAT(m.user_id, ':', m.visit_id), 256)
FROM doemet_live_members m
JOIN doemet_live l ON l.id=m.room_id
JOIN App a ON a.id=l.app_id AND a.publicId='83293368'
WHERE l.ended_at IS NULL AND m.user_id<>l.host_id AND m.visit_id<>''
  AND NOT EXISTS (SELECT 1 FROM doemet_live_views v WHERE v.room_id=m.room_id)
ON DUPLICATE KEY UPDATE visit_key=doemet_live_views.visit_key;

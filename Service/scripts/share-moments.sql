-- 仅开放本次确认的九条动态。保留作者身份、关系限制和其余内容的可见范围。
UPDATE discover_items d
JOIN App a ON a.id=d.app_id AND a.publicId='83293368'
JOIN User u ON u.appId=d.app_id AND u.id=d.owner_id
SET d.attributes=JSON_SET(d.attributes,'$.curated',true)
WHERE d.kind='moment' AND d.status='published' AND d.deleted_at IS NULL
  AND d.attributes->>'$.fixture'='true' AND d.attributes->>'$.curated' IS NULL
  AND u.attributes->>'$.fixture'='true' AND u.attributes->>'$.handoff'='true'
  AND u.status='active' AND u.deleted_at IS NULL
  AND NOT EXISTS (SELECT 1 FROM Identity i WHERE i.appId=u.appId AND i.userId=u.id)
  AND (d.external_id,u.externalId) IN (
    ('handoff:portrait-luna-winter','handoff:Luna'),
    ('handoff:scene-moss-sledding','handoff:River'),
    ('handoff:portrait-elliot-snow-forest','handoff:Elliot'),
    ('handoff:portrait-june-sunshine','handoff:June'),
    ('handoff:portrait-theo-everyday','handoff:Theo'),
    ('handoff:portrait-sofia-snow-day','handoff:Sofia'),
    ('handoff:portrait-cleo-city-walk','handoff:Cleo'),
    ('handoff:portrait-mia-vintage','handoff:Mia'),
    ('handoff:portrait-river-winter','handoff:River')
  );

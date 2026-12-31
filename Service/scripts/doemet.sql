-- 仅扩展 Doemet 开发库，手册验收库维持原来的 87 张表。
-- 每个账号只保留当前推荐日的顺序和进度。新的一天覆盖旧批次。
CREATE TABLE IF NOT EXISTS doemet_daily_moments (
  app_id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  resets_at BIGINT UNSIGNED NOT NULL,
  moment_ids JSON NOT NULL,
  current_index TINYINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (app_id,user_id),
  FOREIGN KEY (app_id,user_id) REFERENCES User(appId,id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS doemet_letters (
  id CHAR(36) PRIMARY KEY,
  app_id CHAR(36) NOT NULL,
  sender_id CHAR(36) NOT NULL,
  recipient_id CHAR(36) NOT NULL,
  request_id VARCHAR(128) NOT NULL,
  digest CHAR(64) NOT NULL,
  carrier VARCHAR(16) NOT NULL,
  body TEXT NOT NULL,
  media_id CHAR(36) NULL,
  paper VARCHAR(16) NOT NULL,
  cost INT UNSIGNED NOT NULL,
  zone VARCHAR(64) NOT NULL,
  status VARCHAR(16) NOT NULL DEFAULT 'travelling',
  sent_at DATETIME(3) NOT NULL,
  arrival_at DATETIME(3) NOT NULL,
  read_at DATETIME(3) NULL,
  cancelled_at DATETIME(3) NULL,
  UNIQUE (app_id,sender_id,request_id),
  INDEX (status,arrival_at), INDEX (app_id,recipient_id,arrival_at), INDEX (app_id,sender_id,sent_at),
  FOREIGN KEY (app_id,sender_id) REFERENCES User(appId,id),
  FOREIGN KEY (app_id,recipient_id) REFERENCES User(appId,id),
  FOREIGN KEY (app_id,media_id) REFERENCES Media(appId,id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS doemet_papers (
  app_id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  acquired_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (app_id,user_id),
  FOREIGN KEY (app_id,user_id) REFERENCES User(appId,id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS doemet_bottles (
  id CHAR(36) PRIMARY KEY,
  app_id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  request_id VARCHAR(128) NOT NULL,
  topic VARCHAR(100) NOT NULL,
  body TEXT NOT NULL,
  paper VARCHAR(16) NOT NULL,
  media_id CHAR(36) NULL,
  status VARCHAR(16) NOT NULL DEFAULT 'pending',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  reviewed_at DATETIME(3) NULL,
  UNIQUE (app_id,user_id,request_id), INDEX (app_id,status,reviewed_at),
  FOREIGN KEY (app_id,user_id) REFERENCES User(appId,id),
  FOREIGN KEY (app_id,media_id) REFERENCES Media(appId,id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 同一对用户所有动态共用一个待回复名额。拒绝或回复后释放。
CREATE TABLE IF NOT EXISTS doemet_replies (
  id CHAR(36) PRIMARY KEY,
  app_id CHAR(36) NOT NULL,
  item_id CHAR(36) NOT NULL,
  sender_id CHAR(36) NOT NULL,
  recipient_id CHAR(36) NOT NULL,
  pending_key VARCHAR(73) NULL,
  request_id VARCHAR(128) NOT NULL,
  body TEXT NOT NULL,
  status VARCHAR(16) NOT NULL DEFAULT 'pending',
  conversation_id CHAR(36) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE (app_id,pending_key), UNIQUE (app_id,sender_id,request_id),
  INDEX (app_id,recipient_id,status),
  FOREIGN KEY (app_id,sender_id) REFERENCES User(appId,id),
  FOREIGN KEY (app_id,recipient_id) REFERENCES User(appId,id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
 
-- 申请幂等记录和主动移除后的冷却期只作用于 Doemet。
CREATE TABLE IF NOT EXISTS doemet_actions (
  app_id CHAR(36) NOT NULL, user_id CHAR(36) NOT NULL,
  action_type VARCHAR(32) NOT NULL, ref_id VARCHAR(128) NOT NULL,
  target_id CHAR(36) NOT NULL, created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY(app_id,user_id,action_type,ref_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 公开广场和直播评论独立于私信。录音不经过公开静态文件目录。
CREATE TABLE IF NOT EXISTS doemet_plaza (
  id CHAR(36) PRIMARY KEY, app_id CHAR(36) NOT NULL, author_id CHAR(36) NOT NULL,
  room_id VARCHAR(36) NOT NULL DEFAULT 'world', request_id VARCHAR(128) NOT NULL,
  body TEXT NOT NULL, audio MEDIUMBLOB, mime VARCHAR(48), created_at DATETIME(3) DEFAULT CURRENT_TIMESTAMP(3),
  hidden_at DATETIME(3), UNIQUE (app_id,author_id,request_id), INDEX (app_id,room_id,created_at)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS doemet_live (
  id CHAR(36) PRIMARY KEY, app_id CHAR(36) NOT NULL, host_id CHAR(36) NOT NULL,
  title VARCHAR(120) NOT NULL, started_at DATETIME(3) DEFAULT CURRENT_TIMESTAMP(3),
  ended_at DATETIME(3), INDEX (app_id,host_id,ended_at)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 视频和封面房共用。每次进房仅保留去重摘要，不记录用户资料或在线时长。
CREATE TABLE IF NOT EXISTS doemet_live_views (
  room_id CHAR(36) NOT NULL, visit_key CHAR(64) NOT NULL,
  PRIMARY KEY (room_id,visit_key),
  FOREIGN KEY (room_id) REFERENCES doemet_live(id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 封面群聊独立于临时视频会话，沿用直播举报、房间消息与审核记录。
CREATE TABLE IF NOT EXISTS doemet_live_chat (
  room_id CHAR(36) PRIMARY KEY, app_id CHAR(36) NOT NULL, host_id CHAR(36) NOT NULL,
  cover_id CHAR(36) NOT NULL, request_id VARCHAR(128) NOT NULL, sample_for CHAR(36), public_since DATETIME(3),
  offline_until DATETIME(3),
  UNIQUE (app_id,host_id,request_id), FOREIGN KEY (room_id) REFERENCES doemet_live(id),
  FOREIGN KEY (app_id,cover_id) REFERENCES Media(appId,id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS doemet_live_members (
  room_id CHAR(36) NOT NULL, user_id CHAR(36) NOT NULL, visit_id VARCHAR(64) NOT NULL,
  seen_at DATETIME(3), muted BOOLEAN NOT NULL DEFAULT FALSE, banned BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (room_id,user_id), INDEX (room_id,seen_at),
  FOREIGN KEY (room_id) REFERENCES doemet_live_chat(room_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 草稿和发送记录使用不同的编号。编辑草稿会换请求号，只有对应版本发送成功后才删除。
CREATE TABLE IF NOT EXISTS doemet_drafts (
  app_id CHAR(36) NOT NULL, user_id CHAR(36) NOT NULL, draft_id VARCHAR(128) NOT NULL,
  request_id VARCHAR(128) NOT NULL, content JSON NOT NULL,
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (app_id,user_id,draft_id),
  UNIQUE (app_id,user_id,request_id),
  FOREIGN KEY (app_id,user_id) REFERENCES User(appId,id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

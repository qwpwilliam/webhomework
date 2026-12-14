<!--
  姓名：齐元铭 | 学号：24001010416 |
  时间：2026-11-09 | 大模型：deepseek-flash

  数据库记录（只追加，不覆盖）
  每次建表 / 改表 / 插入数据后，按执行顺序追加对应 SQL，
  保证仅凭本文件即可在新机器上完整重建数据库。
-->

# 数据库变更记录

- 数据库类型：MySQL 8.0
- 字符集：`utf8mb4` / 排序规则：`utf8mb4_general_ci`
- 库名：`qi_iqiyi`
- 连接凭据：见 `backend/.env`（`DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`），本文档不记录密码

> 执行顺序说明：从上到下依次执行每个「变更」小节中的 SQL 即可完整重建数据库。
> 约定：所有表名、字段名以 `qi_` 开头；每张表建成后必须插入不少于 8 条有真实业务意义的测试数据。

---

## 变更 1：创建数据库（2026-11-09 14:14）

```sql
CREATE DATABASE IF NOT EXISTS qi_iqiyi
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;

USE qi_iqiyi;
```

执行结果：数据库 `qi_iqiyi` 创建成功，当前为空库（0 张表）。

---

## 变更 2：无数据表

当前尚未建表。后续按业务需要建表时，在此文件末尾追加 `CREATE TABLE` 与对应测试数据 `INSERT` 语句。

---

## 变更 3：创建科技新闻表 qi_news 并写入 12 条测试数据（2026-11-09 14:52）

建表说明：主键 `qi_id`，标题 `qi_title`，摘要 `qi_summary`，正文 `qi_content`，
封面 `qi_cover`（相对 `frontend/` 的路径），分类 `qi_category`，来源 `qi_source`，
作者 `qi_author`，发布时间 `qi_publish_time`，阅读量 `qi_view_count`，置顶标记 `qi_is_top`。
共插入 12 条真实业务意义的科技新闻测试数据（≥ 8 条要求已满足）。

```sql
USE qi_iqiyi;

CREATE TABLE IF NOT EXISTS qi_news (
  qi_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '新闻主键',
  qi_title VARCHAR(120) NOT NULL COMMENT '新闻标题',
  qi_summary VARCHAR(255) NOT NULL DEFAULT '' COMMENT '一句话摘要',
  qi_content TEXT COMMENT '正文内容',
  qi_cover VARCHAR(160) NOT NULL DEFAULT '' COMMENT '封面图相对路径',
  qi_category VARCHAR(30) NOT NULL DEFAULT '科技' COMMENT '分类',
  qi_source VARCHAR(60) NOT NULL DEFAULT '' COMMENT '来源媒体',
  qi_author VARCHAR(40) NOT NULL DEFAULT '' COMMENT '作者',
  qi_publish_time DATETIME NOT NULL COMMENT '发布时间',
  qi_view_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '阅读量',
  qi_is_top TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否置顶：1 是，0 否',
  qi_created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '入库时间',
  PRIMARY KEY (qi_id),
  KEY qi_idx_news_category (qi_category),
  KEY qi_idx_news_publish (qi_publish_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='科技新闻表';

INSERT INTO qi_news
  (qi_title, qi_summary, qi_content, qi_cover, qi_category, qi_source, qi_author, qi_publish_time, qi_view_count, qi_is_top)
VALUES
  ('国产大模型推理芯片发布：单卡算力提升至上一代的三倍',
   '新一代训推一体芯片采用 5nm 工艺与片间互联架构，单卡 FP8 算力达到 1200 TFLOPS，已在国内三家智算中心完成适配。',
   '该芯片面向大模型推理场景优化，显存带宽提升至 8TB/s，支持 FP8 与 INT4 混合精度。厂商表示，配套的编译器已兼容主流推理框架，迁移成本可控。',
   'images/news/qi_news_01.svg', '芯片', '科技前线', '记者 齐元铭', '2026-11-08 09:20:00', 12840, 1),
  ('AI 编程助手进入「智能体」阶段，可自主完成整库重构',
   '最新版本把补丁式修改升级为任务级自治：读取仓库、定位缺陷、生成补丁并运行测试，端到端完成率在内部基准上达到 62%。',
   '团队披露的测试显示，智能体在 300 个真实缺陷上修复成功率为 62%，平均耗时 11 分钟。官方强调所有改动仍需人工评审后合入。',
   'images/news/qi_news_02.svg', '人工智能', '极客观察', '编辑 齐元铭', '2026-11-08 14:05:00', 9632, 1),
  ('第三代折叠屏铰链方案落地，折痕深度下降 70%',
   '新铰链采用水滴形双轨结构与超薄 UTG 玻璃，整机厚度降至 8.9mm，屏幕弯折寿命通过 50 万次测试。',
   '供应链人士称，该方案已进入量产爬坡阶段，首批搭载机型将于年底发布，整机重量控制在 218 克。',
   'images/news/qi_news_03.svg', '消费电子', '数码评测室', '编辑 齐元铭', '2026-11-07 20:41:00', 7315, 0),
  ('中国空间站完成首次在轨高温材料凝固实验',
   '实验柜在微重力环境下完成 1600℃ 合金凝固，获取 12 组关键热物性数据，为下一代航空发动机叶片提供依据。',
   '科研团队表示，本次实验同步验证了空间站材料科学实验柜的长期在轨运行能力，后续将开展多批次样品实验。',
   'images/news/qi_news_04.svg', '航天', '太空瞭望', '记者 齐元铭', '2026-11-07 11:12:00', 15230, 0),
  ('固态电池中试线投产：能量密度突破 400Wh/kg',
   '采用硫化物电解质与干法电极工艺，单体能量密度达 412Wh/kg，循环 800 次后容量保持率仍有 91%。',
   '产线规划年产能 2GWh，首批样品将用于高端电动车与低空飞行器，量产成本仍是主要挑战。',
   'images/news/qi_news_05.svg', '新能源', '绿色能源志', '编辑 齐元铭', '2026-11-06 16:33:00', 11048, 0),
  ('量子计算原型机完成新采样任务，求解速度再提两个量级',
   '研究团队在 255 个光子模式下完成高斯玻色采样，相比经典超级计算机的估算耗时缩短约 10^14 倍。',
   '论文指出，该结果仅为特定任务上的量子优越性验证，距离通用量子计算仍有较长路径。',
   'images/news/qi_news_06.svg', '量子科技', '基础科学周刊', '记者 齐元铭', '2026-11-06 08:55:00', 6420, 0),
  ('开源机器人操作系统发布 5.0 版本，实时性提升 4 倍',
   '新版本引入确定性调度内核，控制回路抖动从 800 微秒降至 190 微秒，并原生支持多机器人协同仿真。',
   '社区数据显示，全球已有超过 1200 家企业基于该系统开发产线设备与商用服务机器人。',
   'images/news/qi_news_07.svg', '机器人', '开源观察', '编辑 齐元铭', '2026-11-05 19:26:00', 5891, 0),
  ('6G 试验网完成首次外场验证，单用户峰值速率达 100Gbps',
   '试验网采用太赫兹频段与智能超表面技术，在 300 米视距场景下实现稳定传输，时延低于 0.1 毫秒。',
   '专家提醒，太赫兹覆盖与功耗仍是商用化的关键瓶颈，预计 2030 年前后才会进入规模部署阶段。',
   'images/news/qi_news_08.svg', '通信', '通信世界', '记者 齐元铭', '2026-11-05 10:08:00', 8137, 0),
  ('云端渲染把 3A 游戏搬进浏览器，首帧延迟压到 28ms',
   '基于边缘节点的分布式渲染方案在全国 32 个城市部署，1080P/60fps 场景下码率稳定在 18Mbps。',
   '实测显示，动作类游戏的操作响应与传统主机差距明显缩小，但高峰期排队时间仍有优化空间。',
   'images/news/qi_news_09.svg', '云计算', '云端视界', '编辑 齐元铭', '2026-11-04 21:47:00', 9954, 0),
  ('端侧多模态模型落地智能眼镜，离线也能实时翻译',
   '眼镜端集成 20 亿参数模型，支持 12 种语言离线互译与场景描述，整机重量 46 克，续航 8 小时。',
   '厂商称端侧推理全程不上传图像，隐私风险更可控；复杂问答仍会回落到云端大模型处理。',
   'images/news/qi_news_10.svg', '智能硬件', '穿戴设备志', '编辑 齐元铭', '2026-11-04 13:15:00', 7042, 0),
  ('数据中心液冷改造落地，PUE 从 1.42 降至 1.11',
   '项目采用冷板式液冷与余热回收，单机柜功率密度提升到 45kW，年节电约 3200 万度。',
   '运维团队表示，改造后故障率未出现明显上升，但冷却液水质管理成为新的运维重点。',
   'images/news/qi_news_11.svg', '基础设施', '算力产业网', '记者 齐元铭', '2026-11-03 09:40:00', 4318, 0),
  ('卫星互联网手机直连开启商用测试，无需外置天线',
   '测试区域覆盖西部三个省份，普通智能手机可直接发送短报文与低速图片，单条消息时延约 40 秒。',
   '运营商表示，正式商用后资费将按流量与消息条数分别计费，室内覆盖仍需地面网络补充。',
   'images/news/qi_news_12.svg', '通信', '通信世界', '编辑 齐元铭', '2026-11-02 17:02:00', 12065, 0);

---

## 变更 4：创建用户信息表 qi_users 并写入 8 条测试数据（2026-11-19 10:00）

建表说明：主键 `qi_id`，用户名 `qi_username` (唯一)，加密密码 `qi_password`，昵称 `qi_nickname`，
头像 `qi_avatar`，邮箱 `qi_email`，电话 `qi_phone`，注册时间 `qi_created_at`，更新时间 `qi_updated_at`。
共插入 8 条测试用户数据。

```sql
USE qi_iqiyi;

CREATE TABLE IF NOT EXISTS qi_users (
  qi_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  qi_username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
  qi_password VARCHAR(255) NOT NULL COMMENT '加密后的密码',
  qi_nickname VARCHAR(50) NOT NULL DEFAULT '' COMMENT '昵称',
  qi_avatar VARCHAR(255) NOT NULL DEFAULT '' COMMENT '头像路径',
  qi_email VARCHAR(100) DEFAULT NULL COMMENT '邮箱',
  qi_phone VARCHAR(20) DEFAULT NULL COMMENT '电话',
  qi_created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  qi_updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (qi_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='用户信息表';

INSERT INTO qi_users (qi_username, qi_password, qi_nickname, qi_email, qi_phone) VALUES
('qi_admin', '$2a$10$7Q2g9E/L7jY8uK6J8oQ6u.p5b9Y/R/5Q6J8oQ6u.p5b9Y/R/5Q6', '管理员', 'admin@example.com', '13800138000'),
('qi_user1', '$2a$10$7Q2g9E/L7jY8uK6J8oQ6u.p5b9Y/R/5Q6J8oQ6u.p5b9Y/R/5Q6', '齐元铭01', 'user1@example.com', '13800138001'),
('qi_user2', '$2a$10$7Q2g9E/L7jY8uK6J8oQ6u.p5b9Y/R/5Q6J8oQ6u.p5b9Y/R/5Q6', '齐元铭02', 'user2@example.com', '13800138002'),
('qi_user3', '$2a$10$7Q2g9E/L7jY8uK6J8oQ6u.p5b9Y/R/5Q6J8oQ6u.p5b9Y/R/5Q6', '齐元铭03', 'user3@example.com', '13800138003'),
('qi_user4', '$2a$10$7Q2g9E/L7jY8uK6J8oQ6u.p5b9Y/R/5Q6J8oQ6u.p5b9Y/R/5Q6', '齐元铭04', 'user4@example.com', '13800138004'),
('qi_user5', '$2a$10$7Q2g9E/L7jY8uK6J8oQ6u.p5b9Y/R/5Q6J8oQ6u.p5b9Y/R/5Q6', '齐元铭05', 'user5@example.com', '13800138005'),
('qi_user6', '$2a$10$7Q2g9E/L7jY8uK6J8oQ6u.p5b9Y/R/5Q6J8oQ6u.p5b9Y/R/5Q6', '齐元铭06', 'user6@example.com', '13800138006'),
('qi_user7', '$2a$10$7Q2g9E/L7jY8uK6J8oQ6u.p5b9Y/R/5Q6J8oQ6u.p5b9Y/R/5Q6', '齐元铭07', 'user7@example.com', '13800138007');
```

---

## 变更 4：创建用户表 qi_users 并写入 8 条测试账号（2026-11-19 14:05）

说明：密码统一为 `123456`，入库前用 bcrypt（10 轮）加密，因此下表直接给出密文，
执行后即可用任意账号登录测试。建表脚本对应 `backend/qi_init_users.js`。

```sql
USE qi_iqiyi;

CREATE TABLE IF NOT EXISTS qi_users (
  qi_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  qi_username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
  qi_password VARCHAR(255) NOT NULL COMMENT '加密后的密码',
  qi_nickname VARCHAR(50) NOT NULL DEFAULT '' COMMENT '昵称',
  qi_avatar VARCHAR(255) NOT NULL DEFAULT '' COMMENT '头像路径',
  qi_email VARCHAR(100) DEFAULT NULL COMMENT '邮箱',
  qi_phone VARCHAR(20) DEFAULT NULL COMMENT '电话',
  qi_created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  qi_updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (qi_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='用户信息表';

INSERT INTO qi_users (qi_username, qi_password, qi_nickname, qi_email, qi_phone) VALUES
  ('qi_admin', '$2b$10$910.FQdcA0uKOxWwMF1E1esFa8byXcE075v/h8MJknl3kz7ijcAWG', '管理员',  'admin@example.com', '13800138000'),
  ('qi_user1', '$2b$10$910.FQdcA0uKOxWwMF1E1esFa8byXcE075v/h8MJknl3kz7ijcAWG', '齐元铭01', 'user1@example.com', '13800138001'),
  ('qi_user2', '$2b$10$910.FQdcA0uKOxWwMF1E1esFa8byXcE075v/h8MJknl3kz7ijcAWG', '齐元铭02', 'user2@example.com', '13800138002'),
  ('qi_user3', '$2b$10$910.FQdcA0uKOxWwMF1E1esFa8byXcE075v/h8MJknl3kz7ijcAWG', '齐元铭03', 'user3@example.com', '13800138003'),
  ('qi_user4', '$2b$10$910.FQdcA0uKOxWwMF1E1esFa8byXcE075v/h8MJknl3kz7ijcAWG', '齐元铭04', 'user4@example.com', '13800138004'),
  ('qi_user5', '$2b$10$910.FQdcA0uKOxWwMF1E1esFa8byXcE075v/h8MJknl3kz7ijcAWG', '齐元铭05', 'user5@example.com', '13800138005'),
  ('qi_user6', '$2b$10$910.FQdcA0uKOxWwMF1E1esFa8byXcE075v/h8MJknl3kz7ijcAWG', '齐元铭06', 'user6@example.com', '13800138006'),
  ('qi_user7', '$2b$10$910.FQdcA0uKOxWwMF1E1esFa8byXcE075v/h8MJknl3kz7ijcAWG', '齐元铭07', 'user7@example.com', '13800138007');
```

---

## 变更 5：修正 qi_users 昵称乱码（2026-11-19 14:06）

背景：早期脚本按 GB18030 写入时被按 UTF-8 解码，昵称字段出现 `U+FFFD` 替换字符。
修正语句（按用户名定位，可重复执行）：

```sql
USE qi_iqiyi;

UPDATE qi_users SET qi_nickname = '管理员'   WHERE qi_username = 'qi_admin';
UPDATE qi_users SET qi_nickname = '齐元铭01' WHERE qi_username = 'qi_user1';
UPDATE qi_users SET qi_nickname = '齐元铭02' WHERE qi_username = 'qi_user2';
UPDATE qi_users SET qi_nickname = '齐元铭03' WHERE qi_username = 'qi_user3';
UPDATE qi_users SET qi_nickname = '齐元铭04' WHERE qi_username = 'qi_user4';
UPDATE qi_users SET qi_nickname = '齐元铭05' WHERE qi_username = 'qi_user5';
UPDATE qi_users SET qi_nickname = '齐元铭06' WHERE qi_username = 'qi_user6';
UPDATE qi_users SET qi_nickname = '齐元铭07' WHERE qi_username = 'qi_user7';
```

---

## 变更 6：新增演示账号 qym（2026-11-19 14:24）

说明：密码 `123456`，bcrypt（10 轮）加密后入库，对应 `frontend/qi_login.html` 的演示账号提示。

```sql
USE qi_iqiyi;

INSERT INTO qi_users (qi_username, qi_password, qi_nickname, qi_email, qi_phone)
VALUES ('qym', '$2b$10$57ud4881yjzw4WeVSV0yMuhz0NKRppb/KXF4FY5DnGCyRFHURbVca', '齐元铭', 'qym@example.com', '13800138008');
```

若账号已存在，可改为重置密码：

```sql
UPDATE qi_users
   SET qi_password = '$2b$10$57ud4881yjzw4WeVSV0yMuhz0NKRppb/KXF4FY5DnGCyRFHURbVca'
 WHERE qi_username = 'qym';
```

---

## 变更 7：用户管理角色与视频实体管理（2026-11-19 14:54）

说明：为用户表增加管理员角色。公开注册的新用户默认为 `user`；已有演示账号 `qi_admin`、`qym` 设为 `admin`，可访问受管理员 Session 保护的管理 API。新建视频表并导入 8 条影视目录数据，供后台 CRUD 与实时仪表盘使用。

```sql
USE qi_iqiyi;

ALTER TABLE qi_users
  ADD COLUMN qi_role ENUM('admin', 'user') NOT NULL DEFAULT 'user' COMMENT '账号角色' AFTER qi_phone,
  ADD KEY qi_idx_users_role (qi_role);

UPDATE qi_users SET qi_role = 'user';
UPDATE qi_users SET qi_role = 'admin' WHERE qi_username IN ('qi_admin', 'qym');

CREATE TABLE IF NOT EXISTS qi_videos (
  qi_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '视频主键',
  qi_title VARCHAR(120) NOT NULL COMMENT '视频标题',
  qi_description TEXT COMMENT '内容简介',
  qi_cover VARCHAR(255) NOT NULL DEFAULT '' COMMENT '封面路径',
  qi_category VARCHAR(40) NOT NULL DEFAULT '电影' COMMENT '视频分类',
  qi_director VARCHAR(80) NOT NULL DEFAULT '' COMMENT '导演',
  qi_cast VARCHAR(255) NOT NULL DEFAULT '' COMMENT '主演',
  qi_duration SMALLINT UNSIGNED NOT NULL DEFAULT 90 COMMENT '时长，单位分钟',
  qi_release_year YEAR NOT NULL COMMENT '上映年份',
  qi_status ENUM('draft', 'published', 'offline') NOT NULL DEFAULT 'draft' COMMENT '内容状态',
  qi_created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  qi_updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (qi_id),
  KEY qi_idx_videos_category (qi_category),
  KEY qi_idx_videos_status (qi_status),
  KEY qi_idx_videos_year (qi_release_year)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='视频内容管理表';

INSERT INTO qi_videos
  (qi_id, qi_title, qi_description, qi_cover, qi_category, qi_director, qi_cast, qi_duration, qi_release_year, qi_status)
VALUES
  (1, '山海之间', '一支纪录片团队沿海岸线记录渔村生活与海洋保护实践。', '', '纪录片', '林海', '周宁、陈雨', 94, 2024, 'published'),
  (2, '长街灯火', '老城区街坊共同守护百年书店，在城市更新中找寻新的生活方式。', '', '剧情', '王青', '赵然、李明', 112, 2023, 'published'),
  (3, '星际来信', '青年天文学家追踪一组异常信号，发现它与地球上的旧档案有关。', '', '科幻', '沈默', '许安、郭可', 128, 2025, 'published'),
  (4, '厨房里的四季', '地方厨师走访山村与海岛，记录应季食材和家庭餐桌故事。', '', '美食', '宋雨', '吴辰、何青', 48, 2022, 'published'),
  (5, '追风少年', '少年自行车队为参加全国赛事训练，学习协作、坚持与面对挫折。', '', '运动', '陈岚', '徐扬、刘星', 101, 2024, 'published'),
  (6, '未来实验室', '工程师与学生合作解决社区节能问题，呈现从原型到落地的过程。', '', '科技', '周远', '赵宁、林可', 36, 2025, 'draft'),
  (7, '雨夜来客', '一场暴雨让山间民宿住客暂时断联，每个人都需要重新认识彼此。', '', '悬疑', '顾城', '杨澜、马骁', 106, 2021, 'offline'),
  (8, '城市绿地图', '园艺师走访社区花园，讲述公共空间共建和城市生物多样性。', '', '纪录片', '唐心', '叶青、郑凯', 58, 2023, 'published')
ON DUPLICATE KEY UPDATE
  qi_title = VALUES(qi_title),
  qi_description = VALUES(qi_description),
  qi_cover = VALUES(qi_cover),
  qi_category = VALUES(qi_category),
  qi_director = VALUES(qi_director),
  qi_cast = VALUES(qi_cast),
  qi_duration = VALUES(qi_duration),
  qi_release_year = VALUES(qi_release_year),
  qi_status = VALUES(qi_status);
```

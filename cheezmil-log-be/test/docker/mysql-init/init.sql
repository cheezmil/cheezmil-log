-- 初始化 CheezmilLog 数据库
CREATE DATABASE IF NOT EXISTS cheezmillog CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 创建用户（如果不存在）
CREATE USER IF NOT EXISTS 'cheezmillog'@'%' IDENTIFIED BY 'cheezmillog123';

-- 授权
GRANT ALL PRIVILEGES ON cheezmillog.* TO 'cheezmillog'@'%';
FLUSH PRIVILEGES;

USE cheezmillog;

-- 创建测试表（可选，GORM 会自动创建）
-- 这里只是为了验证数据库连接正常
SELECT 'CheezmilLog MySQL database initialized successfully!' as message;

# 博客系统数据库设计
## 一、设计概述
基于MySQL 8.0，InnoDB引擎，utf8mb4字符集；所有表增加软删除字段`is_delete`，不物理删除数据。
### 表关系
1. users ↔ articles：一对多，用户删除级联删除文章
2. categories ↔ articles：一对多，分类删除文章分类置空

## 1. 用户表 users
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | bigint | 主键、自增 | 用户唯一ID |
| username | varchar(50) | 非空、唯一 | 用户名 |
| email | varchar(100) | 非空、唯一 | 登录邮箱 |
| password | varchar(100) | 非空 | 加密密码 |
| avatar | varchar(255) | 可为空 | 头像URL |
| created_at | datetime | 默认当前时间 | 创建时间 |
| is_delete | tinyint | 默认0 | 0正常 1已删除 |

## 2. 分类表 categories
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | bigint | 主键、自增 | 分类ID |
| name | varchar(30) | 非空、唯一 | 分类名称 |
| description | varchar(200) | 可为空 | 分类简介 |
| is_delete | tinyint | 默认0 | 0正常 1已删除 |

## 3. 文章表 articles
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | bigint | 主键、自增 | 文章ID |
| title | varchar(120) | 非空 | 文章标题 |
| content | text | 非空 | Markdown正文 |
| cover | varchar(255) | 可为空 | 封面图URL |
| category | bigint | 可为空、外键 | 所属分类ID |
| tags | json | 可为空 | 标签数组 |
| author_id | bigint | 非空、外键 | 作者用户ID |
| views | int | 默认0 | 浏览次数 |
| created_at | datetime | 默认当前时间 | 创建时间 |
| updated_at | datetime | 更新自动刷新 | 修改时间 |
| is_delete | tinyint | 默认0 | 0正常 1已删除 |

## 建表SQL
```sql
-- 用户表
CREATE TABLE `users` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '用户主键ID',
  `username` varchar(50) NOT NULL COMMENT '用户名',
  `email` varchar(100) NOT NULL COMMENT '登录邮箱',
  `password` varchar(100) NOT NULL COMMENT '加密密码',
  `avatar` varchar(255) DEFAULT NULL COMMENT '头像URL',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `is_delete` tinyint DEFAULT 0 COMMENT '软删除 0正常 1删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_username` (`username`),
  UNIQUE KEY `idx_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 分类表
CREATE TABLE `categories` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '分类主键ID',
  `name` varchar(30) NOT NULL COMMENT '分类名称',
  `description` varchar(200) DEFAULT NULL COMMENT '分类描述',
  `is_delete` tinyint DEFAULT 0 COMMENT '软删除 0正常 1删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_category_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='文章分类表';

-- 文章表
CREATE TABLE `articles` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '文章主键ID',
  `title` varchar(120) NOT NULL COMMENT '文章标题',
  `content` text NOT NULL COMMENT 'Markdown正文',
  `cover` varchar(255) DEFAULT NULL COMMENT '封面图URL',
  `category` bigint DEFAULT NULL COMMENT '分类ID',
  `tags` json DEFAULT NULL COMMENT '标签数组',
  `author_id` bigint NOT NULL COMMENT '作者用户ID',
  `views` int DEFAULT 0 COMMENT '浏览量',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `is_delete` tinyint DEFAULT 0 COMMENT '软删除 0正常 1删除',
  PRIMARY KEY (`id`),
  KEY `idx_author` (`author_id`),
  KEY `idx_category` (`category`),
  CONSTRAINT `fk_article_author` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_article_category` FOREIGN KEY (`category`) REFERENCES `categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='博客文章表';
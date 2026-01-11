-- =================================================================
-- 健身追踪器 (Fitness Tracker) 数据库 schema
-- 目标数据库: MySQL 8.0
-- =================================================================

-- -----------------------------------------------------
-- 表 1: `users` (用户表)
-- 存储用户的基本信息，用于登录和注册。
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(50) NOT NULL,
  `email` VARCHAR(100) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL COMMENT '存储哈希后的密码 (例如使用 bcrypt)',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `username_UNIQUE` (`username` ASC) VISIBLE,
  UNIQUE INDEX `email_UNIQUE` (`email` ASC) VISIBLE)
ENGINE = InnoDB
COMMENT = '存储用户信息和登录凭据';


-- -----------------------------------------------------
-- 表 2: `exercises_library` (动作库表)
-- 存储每个用户自定义的训练动作。
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `exercises_library` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL COMMENT '外键, 关联到 users(id)',
  `name` VARCHAR(100) NOT NULL COMMENT '动作名称 (例如: 杠铃卧推)',
  `icon_name` VARCHAR(50) NULL COMMENT '图标名称 (例如: dumbbell, user)',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `fk_exercises_library_users_idx` (`user_id` ASC) VISIBLE,
  UNIQUE INDEX `user_exercise_name_UNIQUE` (`user_id` ASC, `name` ASC) VISIBLE COMMENT '确保一个用户不会重复创建同名动作',
  CONSTRAINT `fk_exercises_library_users`
    FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`)
    ON DELETE CASCADE
    ON UPDATE NO ACTION)
ENGINE = InnoDB
COMMENT = '存储用户创建的训练动作库';


-- -----------------------------------------------------
-- 表 3: `workouts` (训练记录表)
-- 每次训练的主要记录，关联到特定用户。
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `workouts` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL COMMENT '外键, 关联到 users(id)',
  `workout_date` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '训练开始的时间',
  `notes` TEXT NULL COMMENT '可选的训练笔记',
  PRIMARY KEY (`id`),
  INDEX `fk_workouts_users_idx` (`user_id` ASC) VISIBLE,
  CONSTRAINT `fk_workouts_users`
    FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`)
    ON DELETE CASCADE
    ON UPDATE NO ACTION)
ENGINE = InnoDB
COMMENT = '存储用户的每一次训练会话';


-- -----------------------------------------------------
-- 表 4: `workout_exercises` (训练动作详情表)
-- 存储某次训练中包含的具体动作，关联到 `workouts` 和 `exercises_library`。
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `workout_exercises` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `workout_id` INT NOT NULL COMMENT '外键, 关联到 workouts(id)',
  `exercise_library_id` INT NOT NULL COMMENT '外键, 关联到 exercises_library(id)',
  `order_index` INT NOT NULL DEFAULT 0 COMMENT '动作在训练中的顺序 (0, 1, 2...)',
  PRIMARY KEY (`id`),
  INDEX `fk_workout_exercises_workouts_idx` (`workout_id` ASC) VISIBLE,
  INDEX `fk_workout_exercises_library_idx` (`exercise_library_id` ASC) VISIBLE,
  CONSTRAINT `fk_workout_exercises_workouts`
    FOREIGN KEY (`workout_id`)
    REFERENCES `workouts` (`id`)
    ON DELETE CASCADE
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_workout_exercises_library`
    FOREIGN KEY (`exercise_library_id`)
    REFERENCES `exercises_library` (`id`)
    ON DELETE RESTRICT
    ON UPDATE NO ACTION)
ENGINE = InnoDB
COMMENT = '存储一次训练中执行的具体动作项';


-- -----------------------------------------------------
-- 表 5: `workout_sets` (训练组数详情表)
-- 存储每个训练动作的具体组数、目标和完成状态。
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `workout_sets` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `exercise_id` INT NOT NULL COMMENT '外键, 关联到 workout_exercises(id)',
  `set_number` INT NOT NULL COMMENT '组数序号 (例如: 1, 2, 3)',
  `target_reps` INT NOT NULL DEFAULT 0 COMMENT '目标次数',
  `target_weight` DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT '目标重量 (例如: 50.50 kg)',
  `completed` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否完成 (0 = 否, 1 = 是)',
  PRIMARY KEY (`id`),
  INDEX `fk_workout_sets_workout_exercises_idx` (`exercise_id` ASC) VISIBLE,
  CONSTRAINT `fk_workout_sets_workout_exercises`
    FOREIGN KEY (`exercise_id`)
    REFERENCES `workout_exercises` (`id`)
    ON DELETE CASCADE
    ON UPDATE NO ACTION)
ENGINE = InnoDB
COMMENT = '存储每个动作的具体组数数据';
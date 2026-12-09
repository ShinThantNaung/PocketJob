ALTER TABLE `users` ADD COLUMN `email_verified_at` DATETIME(3) NULL;

-- Users that existed before email verification was introduced remain able to sign in.
UPDATE `users` SET `email_verified_at` = CURRENT_TIMESTAMP(3) WHERE `email_verified_at` IS NULL;

CREATE TABLE `email_verifications` (
    `user_id` VARCHAR(191) NOT NULL,
    `code_hash` CHAR(64) NOT NULL,
    `expires_at` DATETIME(3) NOT NULL,
    `attempts` INTEGER NOT NULL DEFAULT 0,
    `sent_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`user_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `email_verifications` ADD CONSTRAINT `email_verifications_user_id_fkey`
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

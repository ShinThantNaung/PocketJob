CREATE TABLE `cv_files` (
    `id` VARCHAR(191) NOT NULL,
    `owner_id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `type` VARCHAR(191) NOT NULL,
    `content` MEDIUMBLOB NOT NULL,
    CONSTRAINT `cv_files_content_size` CHECK (OCTET_LENGTH(`content`) BETWEEN 1 AND 16000000),
    PRIMARY KEY (`id`),
    CONSTRAINT `cv_files_owner_id_fkey` FOREIGN KEY (`owner_id`)
        REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `user_profiles`
    ADD COLUMN `cv_file_id` VARCHAR(191) NULL,
    ADD CONSTRAINT `user_profiles_cv_file_id_fkey` FOREIGN KEY (`cv_file_id`)
        REFERENCES `cv_files`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `job_applications`
    ADD COLUMN `cv_snapshot_file_id` VARCHAR(191) NULL,
    ADD CONSTRAINT `job_applications_cv_snapshot_file_id_fkey` FOREIGN KEY (`cv_snapshot_file_id`)
        REFERENCES `cv_files`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

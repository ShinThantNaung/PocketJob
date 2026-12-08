
-- Change the foreign key actions to RESTRICT
-- so the target columns can be used in the CHECK constraint.

ALTER TABLE `reports`
DROP FOREIGN KEY `reports_reported_job_post_id_fkey`;

ALTER TABLE `reports`
DROP FOREIGN KEY `reports_reported_user_id_fkey`;

ALTER TABLE `reports`
ADD CONSTRAINT `reports_reported_job_post_id_fkey`
FOREIGN KEY (`reported_job_post_id`)
REFERENCES `job_posts`(`id`)
ON DELETE RESTRICT
ON UPDATE RESTRICT;

ALTER TABLE `reports`
ADD CONSTRAINT `reports_reported_user_id_fkey`
FOREIGN KEY (`reported_user_id`)
REFERENCES `users`(`id`)
ON DELETE RESTRICT
ON UPDATE RESTRICT;

-- Ensure a report targets exactly one user or one job post.

ALTER TABLE `reports`
ADD CONSTRAINT `report_exactly_one_target`
CHECK (
  (
    `reported_user_id` IS NOT NULL
    AND `reported_job_post_id` IS NULL
  )
  OR
  (
    `reported_user_id` IS NULL
    AND `reported_job_post_id` IS NOT NULL
  )
);

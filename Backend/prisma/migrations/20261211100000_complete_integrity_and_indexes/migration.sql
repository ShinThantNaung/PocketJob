-- Existing API writes require exactly one report target. Verify any manual rows
-- before deploying this constraint to an existing database.
ALTER TABLE `reports` ADD CONSTRAINT `reports_exactly_one_target`
  CHECK ((`reported_user_id` IS NULL) <> (`reported_job_post_id` IS NULL));

CREATE INDEX `job_posts_status_created_at_idx` ON `job_posts`(`status`, `created_at`);
CREATE INDEX `job_posts_recruiter_id_status_idx` ON `job_posts`(`recruiter_id`, `status`);
CREATE INDEX `job_applications_finder_id_applied_at_idx` ON `job_applications`(`finder_id`, `applied_at`);
CREATE INDEX `notifications_user_id_is_read_created_at_idx` ON `notifications`(`user_id`, `is_read`, `created_at`);
CREATE INDEX `reports_status_created_at_idx` ON `reports`(`status`, `created_at`);
CREATE INDEX `report_reviews_report_id_reviewed_at_idx` ON `report_reviews`(`report_id`, `reviewed_at`);

-- User administration uses an independent username; email remains optional.
ALTER TABLE `User` MODIFY `email` VARCHAR(191) NULL;
ALTER TABLE `User` ADD COLUMN `username` VARCHAR(191) NOT NULL;
CREATE UNIQUE INDEX `User_username_key` ON `User`(`username`);

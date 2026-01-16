CREATE TABLE `batchTestJobs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`jobName` varchar(255) NOT NULL,
	`status` enum('pending','processing','completed','failed') NOT NULL DEFAULT 'pending',
	`totalTests` int NOT NULL,
	`completedTests` int NOT NULL DEFAULT 0,
	`failedTests` int NOT NULL DEFAULT 0,
	`testRecordIds` text,
	`errorMessage` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `batchTestJobs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `testRecords` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`promptA` text NOT NULL,
	`promptB` text NOT NULL,
	`resultA` text NOT NULL,
	`resultB` text NOT NULL,
	`notes` text,
	`testName` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `testRecords_id` PRIMARY KEY(`id`)
);

CREATE TABLE `dailySnapshots` (
	`date` text PRIMARY KEY NOT NULL,
	`completionRate` real,
	`tasksCompleted` integer,
	`totalTasksCount` integer,
	`wasPerfectDay` integer DEFAULT false
);
--> statement-breakpoint
CREATE TABLE `task` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`frequency` integer DEFAULT 1 NOT NULL,
	`streak` integer DEFAULT 0,
	`createdAt` integer
);
--> statement-breakpoint
CREATE TABLE `taskAchievement` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`taskId` integer NOT NULL,
	`label` text,
	`date` integer NOT NULL,
	FOREIGN KEY (`taskId`) REFERENCES `task`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `taskLog` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`taskId` integer NOT NULL,
	`date` text NOT NULL,
	FOREIGN KEY (`taskId`) REFERENCES `task`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `user` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`age` integer,
	`avatar` text,
	`currentStreak` integer DEFAULT 0,
	`longestStreak` integer DEFAULT 0,
	`perfectDays` integer DEFAULT 0,
	`createdAt` integer,
	`lastStreakUpdate` integer,
	`totalConsistency` real DEFAULT 0
);

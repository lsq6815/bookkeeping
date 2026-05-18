CREATE TABLE `transactions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`amount` real NOT NULL,
	`type` text NOT NULL,
	`category` text NOT NULL,
	`description` text,
	`date` integer NOT NULL,
	`created_at` integer,
	`updated_at` integer
);

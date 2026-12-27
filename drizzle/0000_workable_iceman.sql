CREATE TABLE `rooms` (
	`code` text PRIMARY KEY NOT NULL,
	`data` text NOT NULL,
	`rev` integer NOT NULL,
	`updated` integer NOT NULL,
	`queue` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `open_rooms` ON `rooms` (`queue`,`updated`);
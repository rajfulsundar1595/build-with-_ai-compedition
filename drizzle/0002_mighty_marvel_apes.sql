CREATE TABLE `planningAreas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`countryCode` varchar(3) NOT NULL,
	`name` varchar(120) NOT NULL,
	`administrativeLevel` varchar(80) NOT NULL,
	`geometryJson` json,
	`sourceName` varchar(255) NOT NULL,
	`sourceUrl` text,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `planningAreas_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `publicInvestmentRecords` (
	`id` int AUTO_INCREMENT NOT NULL,
	`countryCode` varchar(3) NOT NULL,
	`planningArea` varchar(120) NOT NULL,
	`sector` varchar(64) NOT NULL,
	`periodLabel` varchar(64) NOT NULL,
	`amount` float NOT NULL,
	`currency` varchar(12) NOT NULL,
	`sourceName` varchar(255) NOT NULL,
	`sourceUrl` text,
	`approvedBy` varchar(64) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `publicInvestmentRecords_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `citizenRequests` ADD `countryCode` varchar(3) DEFAULT 'IN' NOT NULL;--> statement-breakpoint
ALTER TABLE `citizenRequests` ADD `audioStorageKey` varchar(512);--> statement-breakpoint
ALTER TABLE `citizenRequests` ADD `audioContentType` varchar(64);--> statement-breakpoint
ALTER TABLE `citizenRequests` ADD `audioUploadedBy` varchar(64);--> statement-breakpoint
ALTER TABLE `citizenRequests` ADD `audioExpiresAt` timestamp;--> statement-breakpoint
ALTER TABLE `citizenRequests` ADD `audioRevokedAt` timestamp;
CREATE TABLE `citizenRequests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`referenceId` varchar(32) NOT NULL,
	`originalText` text NOT NULL,
	`translatedText` text,
	`summary` text,
	`extractedNeeds` json,
	`preferredLanguage` varchar(32) NOT NULL,
	`serviceCategory` varchar(64) NOT NULL,
	`planningArea` varchar(120) NOT NULL,
	`privateLocationHint` text,
	`submissionChannel` varchar(32) NOT NULL,
	`consentVersion` varchar(24) NOT NULL,
	`consentGiven` boolean NOT NULL,
	`analysisStatus` enum('pending','analysed','needs_review') NOT NULL DEFAULT 'pending',
	`classification` varchar(120),
	`confidence` float,
	`sensitiveFlag` boolean NOT NULL DEFAULT false,
	`sensitivityReasons` text,
	`reviewerNote` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `citizenRequests_id` PRIMARY KEY(`id`),
	CONSTRAINT `citizenRequests_referenceId_unique` UNIQUE(`referenceId`)
);
--> statement-breakpoint
CREATE TABLE `decisionHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`recommendationId` int NOT NULL,
	`action` varchar(64) NOT NULL,
	`reason` text NOT NULL,
	`actorOpenId` varchar(64) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `decisionHistory_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `projectRecommendations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`planningArea` varchar(120) NOT NULL,
	`title` varchar(255) NOT NULL,
	`sector` varchar(64) NOT NULL,
	`priorityScore` float NOT NULL,
	`priorityBand` enum('High','Medium','Monitor') NOT NULL,
	`factors` json NOT NULL,
	`rationale` text NOT NULL,
	`status` enum('draft','under_review','accepted','deferred','rejected') NOT NULL DEFAULT 'draft',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `projectRecommendations_id` PRIMARY KEY(`id`)
);

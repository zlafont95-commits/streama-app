CREATE TABLE IF NOT EXISTS creator_catalog_items (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  ownerId INT NOT NULL,
  mediaType ENUM('track', 'video', 'podcast') NOT NULL,
  title VARCHAR(255) NOT NULL,
  creatorName VARCHAR(255) NOT NULL,
  storageKey VARCHAR(512) NOT NULL,
  artworkUrl VARCHAR(500) NULL,
  rightsAttested BOOLEAN NOT NULL DEFAULT FALSE,
  rightsStatement TEXT NULL,
  moderationStatus ENUM('draft', 'submitted', 'approved', 'rejected', 'revoked') NOT NULL DEFAULT 'draft',
  moderationNote TEXT NULL,
  reviewedBy INT NULL,
  reviewedAt TIMESTAMP NULL,
  publishedAt TIMESTAMP NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

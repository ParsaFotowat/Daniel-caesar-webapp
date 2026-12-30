-- Daniel Caesar warranty database (MySQL 5.7+ / MariaDB 10.3+).
-- install.php runs this file once; it is safe to run again (every table uses IF NOT EXISTS).
-- All times are stored in UTC.

-- Colour variants of each model, keyed by the Holoo barcode (2600000xxx, xxx = colour code).
CREATE TABLE IF NOT EXISTS dc_variants (
  barcode      VARCHAR(20)  NOT NULL PRIMARY KEY,
  model_no     VARCHAR(20)  NOT NULL,
  factory_no   VARCHAR(40)  NOT NULL DEFAULT '',
  case_band    VARCHAR(80)  NOT NULL DEFAULT '',
  dial         VARCHAR(80)  NOT NULL DEFAULT '',
  qty_ordered  INT UNSIGNED NOT NULL DEFAULT 0,
  serial_seq   INT UNSIGNED NOT NULL DEFAULT 0,
  KEY dc_variants_model (model_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Staff accounts for the panel at /admin.
CREATE TABLE IF NOT EXISTS dc_users (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(60)  NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at    DATETIME     NOT NULL,
  UNIQUE KEY dc_users_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- One row per "generate" action in the panel.
CREATE TABLE IF NOT EXISTS dc_batches (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  variant_barcode VARCHAR(20)  NOT NULL,
  qty             INT UNSIGNED NOT NULL,
  created_by      INT UNSIGNED NULL,
  created_at      DATETIME     NOT NULL,
  KEY dc_batches_variant (variant_barcode),
  CONSTRAINT dc_batches_variant_fk FOREIGN KEY (variant_barcode) REFERENCES dc_variants (barcode)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- One row per watch: its serial and the secret 12-character code printed as a QR on the warranty card.
CREATE TABLE IF NOT EXISTS dc_warranties (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  code            CHAR(12)     NOT NULL,
  serial          VARCHAR(40)  NOT NULL,
  model           VARCHAR(20)  NOT NULL,
  variant_barcode VARCHAR(20)  NULL,
  batch_id        INT UNSIGNED NULL,
  status          ENUM('pending','active','void') NOT NULL DEFAULT 'pending',
  owner_name      VARCHAR(120) NULL,
  owner_phone     VARCHAR(20)  NULL,
  owner_email     VARCHAR(254) NULL,
  owner_province  VARCHAR(40)  NULL,
  owner_city      VARCHAR(80)  NULL,
  owner_gender    ENUM('male','female') NULL,
  activated_at    DATETIME     NULL,
  expires_at      DATETIME     NULL,
  created_at      DATETIME     NOT NULL,
  UNIQUE KEY dc_warranties_code (code),
  UNIQUE KEY dc_warranties_serial (serial),
  KEY dc_warranties_batch (batch_id),
  KEY dc_warranties_variant (variant_barcode),
  KEY dc_warranties_model (model),
  KEY dc_warranties_phone (owner_phone),
  KEY dc_warranties_province (owner_province),
  CONSTRAINT dc_warranties_variant_fk FOREIGN KEY (variant_barcode) REFERENCES dc_variants (barcode),
  CONSTRAINT dc_warranties_batch_fk FOREIGN KEY (batch_id) REFERENCES dc_batches (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- History: created, activated, voided.
CREATE TABLE IF NOT EXISTS dc_events (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  warranty_id INT UNSIGNED NOT NULL,
  type        VARCHAR(20)  NOT NULL,
  actor       INT UNSIGNED NULL,
  ip          VARCHAR(45)  NULL,
  created_at  DATETIME     NOT NULL,
  KEY dc_events_warranty (warranty_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Messages from the contact page.
CREATE TABLE IF NOT EXISTS dc_messages (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(120) NOT NULL,
  contact    VARCHAR(160) NOT NULL,
  topic      VARCHAR(80)  NOT NULL DEFAULT '',
  message    TEXT         NOT NULL,
  ip         VARCHAR(45)  NULL,
  created_at DATETIME     NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sale prices sent from Holoo (ARTICLE.Sel_Price, rial) by the shop PC's sync script.
CREATE TABLE IF NOT EXISTS dc_prices (
  barcode    VARCHAR(20) NOT NULL PRIMARY KEY,
  base_rial  BIGINT UNSIGNED NOT NULL,
  stock      INT UNSIGNED NULL,
  updated_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Key/value settings: price_markup, sync_key_hash, last_price_sync, last_stock_sync, stock_limit, stock_text_*.
CREATE TABLE IF NOT EXISTS dc_settings (
  name  VARCHAR(40)  NOT NULL PRIMARY KEY,
  value VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Simple per-IP rate limiting for sign-in, activation and the contact form.
CREATE TABLE IF NOT EXISTS dc_throttle (
  ip           VARCHAR(45) NOT NULL,
  action       VARCHAR(20) NOT NULL,
  hits         INT UNSIGNED NOT NULL DEFAULT 0,
  window_start DATETIME    NOT NULL,
  PRIMARY KEY (ip, action)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

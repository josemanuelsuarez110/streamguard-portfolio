CREATE DATABASE fraud_db;

\c fraud_db;

-- 1. Raw Transactions (Optional for debug, usually kept in memory/Spark state)
CREATE TABLE IF NOT EXISTS transactions_raw (
    transaction_id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50),
    amount DECIMAL(10, 2),
    merchant_id VARCHAR(50),
    transaction_time TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Aggregated Metrics (Tumbling Window output from Spark)
CREATE TABLE IF NOT EXISTS transaction_metrics (
    window_start TIMESTAMP,
    window_end TIMESTAMP,
    total_transactions INT,
    total_amount DECIMAL(15, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (window_start, window_end)
);

-- 3. Fraud Alerts (Anomalies detected in Real-time)
CREATE TABLE IF NOT EXISTS fraud_alerts (
    alert_id SERIAL PRIMARY KEY,
    transaction_id VARCHAR(50),
    user_id VARCHAR(50),
    amount DECIMAL(10, 2),
    fraud_reason VARCHAR(255),
    detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index for fast queries by the frontend dashboard
CREATE INDEX idx_fraud_alerts_time ON fraud_alerts(detected_at DESC);
CREATE INDEX idx_metrics_time ON transaction_metrics(window_start DESC);

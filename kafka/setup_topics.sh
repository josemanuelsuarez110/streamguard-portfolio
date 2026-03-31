#!/bin/bash
# wait until Kafka is ready
echo "Waiting for Kafka to be ready..."
sleep 10

echo "Creating topics..."

# 1. Raw Transactions Topic: The main ingestion point (3 partitions for horizontal scaling)
docker exec kafka kafka-topics.sh --create --topic transactions_raw \
  --bootstrap-server localhost:9092 --partitions 3 --replication-factor 1 \
  --if-not-exists

# 2. Fraud Alerts Topic: Dedicated topic for anomalies (Fast processing, 1 partition for ordering)
docker exec kafka kafka-topics.sh --create --topic fraud_alerts \
  --bootstrap-server localhost:9092 --partitions 1 --replication-factor 1 \
  --if-not-exists

# 3. Transaction Metrics: High-level windowed aggregations
docker exec kafka kafka-topics.sh --create --topic transaction_metrics \
  --bootstrap-server localhost:9092 --partitions 1 --replication-factor 1 \
  --if-not-exists

echo "Topics created successfully:"
docker exec kafka kafka-topics.sh --list --bootstrap-server localhost:9092

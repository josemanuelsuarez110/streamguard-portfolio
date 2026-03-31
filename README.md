# 🛡️ StreamGuard: Real-Time Fraud Detection & Data Streaming Platform

![Architecture](https://img.shields.io/badge/Architecture-Event--Driven-blue?style=for-the-badge&logo=apachekafka)
![Spark](https://img.shields.io/badge/Processing-PySpark-E25A1C?style=for-the-badge&logo=apachespark&logoColor=white)
![Airflow](https://img.shields.io/badge/Orchestration-Airflow-017CEE?style=for-the-badge&logo=apacheairflow&logoColor=white)
![Next.js](https://img.shields.io/badge/Frontend-Next.js-black?style=for-the-badge&logo=next.js&logoColor=white)

StreamGuard is an **end-to-end, production-ready Real-Time Data Streaming pipeline** designed to detect financial fraud anomalies with sub-second latency. Building upon a robust Event-Driven Architecture, the system demonstrates an advanced usage of distributed pub/sub messaging, stateful stream processing, and pipeline orchestration.

---

## 🎯 Project Objectives

* **High-Throughput Ingestion**: Capture thousands of simulated financial transactions per second using **Apache Kafka**.
* **Real-Time Stream Processing**: Utilize **Apache Spark Structured Streaming** to calculate tumbling window aggregates, watermark late events, and evaluate complex fraud detection rules.
* **Persistent Storage & Serving**: Sink aggregated metrics and fraud alerts into a **PostgreSQL** database for downstream API consumption.
* **Orchestration & Data Quality**: Leverage **Apache Airflow** to orchestrate historical backfills, monitor pipeline health, and ensure data freshness.
* **Real-Time Visualization**: A modern **Next.js** interactive dashboard (Vercel-ready) to visualize transaction velocities and live anomalies.

---

## 🏗️ Architecture

1. **Producers Layer (`producers/`)**: Python generators simulate high-throughput user activity (online, in-store, app) sending payloads to Kafka.
2. **Message Broker (`kafka/`)**: Apache Kafka handles the immutable distributed commit log (Topic: `transactions_raw` partitioned for scale).
3. **Processing Layer (`spark/`)**: 
   * **Real-Time Fraud Engine**: Detects single anomalies (e.g., highly unusual amounts over $10,000) and routes them to `fraud_alerts`.
   * **Stateful Aggregations**: Uses Spark's `withWatermark` and tumbling windows to compute volume and velocities per minute, writing directly to Postgres using the JDBC sink.
4. **Orchestration (`airflow/`)**: Manages the deployment schema, continuous pipeline health checks, and batch constraints.
5. **Dashboard (`frontend/`)**: Next.js & Recharts for real-time visualization.

---

## 🚦 Getting Started (Local Development)

The entire backend infrastructure is containerized. To spin up the cluster, ensure you have **Docker** and **Docker Compose** installed.

### 1. Start the Infrastructure
```bash
docker-compose up -d
```
> **Note:** This will spin up Zookeeper, Kafka, Spark Master/Worker, PostgreSQL, and Airflow. Please ensure you have at least 8GB of RAM allocated to Docker.

### 2. Configure Kafka Topics
```bash
chmod +x ./kafka/setup_topics.sh
./kafka/setup_topics.sh
```

### 3. Generate Mock Data
In a virtual environment, install the producer dependencies and start streaming:
```bash
cd producers
pip install -r requirements.txt
python transaction_generator.py
```

### 4. Submit the PySpark Streaming Job
```bash
docker exec -it spark-master spark-submit \
  --packages org.apache.spark:spark-sql-kafka-0-10_2.12:3.4.1,org.postgresql:postgresql:42.6.0 \
  /opt/bitnami/spark/jobs/fraud_detection_streaming.py
```

### 5. Launch the Frontend Dashboard
Open a new terminal to start the Next.js visualizer:
```bash
cd frontend
npm run dev
```
Navigate to `http://localhost:3000` to see the real-time activity and alerts!

---

## 🧠 Key Technical Concepts Demonstrated

* **Exactly-Once Semantics**: Achieved via Kafka offsets and Spark write-ahead logs (Checkpoints).
* **Late Data Handling**: Implementation of Watermarking in PySpark to accept delayed POS events safely without indefinitely growing state sizes.
* **Horizontal Scalability**: The input Kafka topic is partitioned (`--partitions 3`) allowing multiple Spark workers to read from the stream concurrently.
* **Separation of Concerns**: Isolated Airflow orchestrator purely dedicated to health checks and batch metrics, decoupled from the streaming logic.

---

## 🚀 Deployment (Portfolio)
The **Next.js frontend** is completely decoupled and configured to showcase a Live Demo mode on **Vercel** for portfolio purposes, allowing recruiters to interact with the simulated data feed even when the heavy Kafka/Spark backend is off.

> **Status:** LISTO PARA PRODUCCIÓN ✅

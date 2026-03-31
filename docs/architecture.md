# 🏗️ StreamGuard Architecture Diagram

Below is the conceptual architecture of the Real-Time Fraud Detection System (StreamGuard).

## 📊 End-to-End Pipeline

```mermaid
graph TD
    classDef producer fill:#2d3748,stroke:#4299e1,stroke-width:2px,color:#e2e8f0
    classDef broker fill:#1a202c,stroke:#38a169,stroke-width:2px,color:#e2e8f0
    classDef processor fill:#2c1e36,stroke:#ed8936,stroke-width:2px,color:#e2e8f0
    classDef storage fill:#1e3a8a,stroke:#805ad5,stroke-width:2px,color:#e2e8f0
    classDef orchestrator fill:#2b6cb0,stroke:#63b3ed,stroke-width:2px,color:#e2e8f0
    classDef serving fill:#0f172a,stroke:#e2e8f0,stroke-width:2px,color:#e2e8f0

    subgraph Data Sources [Data Producers]
        A1(Online Tx) ::: producer
        A2(In-Store POS) ::: producer
        A3(Mobile App) ::: producer
    end

    subgraph Messaging [Apache Kafka Broker]
        B1[(topics: transactions_raw)] ::: broker
        B2[(topics: fraud_alerts)] ::: broker
        B3[(topics: transaction_metrics)] ::: broker
    end

    subgraph Streaming Processing [Apache Spark Structured Streaming]
        C1[Fraud Rules Engine] ::: processor
        C2[Tumbling Window Aggregator<br/>watermark: 1m] ::: processor
        C3[Checkpoints - Write-Ahead Logs] ::: processor
    end

    subgraph Storage [Serving Database]
        D1[(PostgreSQL <br/>fraud_db)] ::: storage
    end

    subgraph Consumers [Frontend & APIs]
        E1[Next.js Dashboard <br/>Vercel Deployment] ::: serving
    end

    subgraph Orchestration [Apache Airflow]
        F1((Data Freshness DAG)) ::: orchestrator
        F2((Historical Batch DAG)) ::: orchestrator
    end

    A1 -->|JSON Payload| B1
    A2 -->|JSON Payload| B1
    A3 -->|JSON Payload| B1

    B1 -->|Consumer Group: Spark| C1
    B1 -->|Consumer Group: Spark| C2

    C1 -->|Rule Match: Alert| B2
    C1 -->|JDBC Append| D1

    C2 -->|Tumbling Window Stats| B3
    C2 -->|JDBC Upsert/Append| D1
    
    C1 -.->|State Tracking| C3
    C2 -.->|State Tracking| C3

    D1 -->|API Fetch| E1
    B2 -->|Optional Pub/Sub| E1
    
    F1 -.->|Monitor Sink| D1
    F1 -.->|Healthcheck| C1
```

## 🛠️ Components Justification

### Data Producers (Python)
Simulates realistic, unbounded data streams. Python enables writing highly customized distributions and random delays to mirror real-life POS/E-commerce traffic limits.

### Apache Kafka (Broker)
Kafka acts as the high-throughput, fault-tolerant message queue. We configured `transactions_raw` with **3 partitions** to allow up to 3 Spark consumers (executors) to read in parallel, enabling horizontal scalability.

### Apache Spark Streaming (Processor)
Chosen over Apache Flink or Kafka Streams purely to demonstrate complex micro-batch distributed engine capabilities. Structural Streaming is fantastic at Exactly-Once semantics using internal checkpointing and the HDFS/Local storage. Spark `withWatermark` provides natively managed late data.

### Apache Airflow (Orchestrator)
Orchestration for *streaming* is usually anti-pattern, but Airflow is used here to monitor data quality. The DAG periodically verifies if records have hit the Postgres sink.

### Next.js & TailwindCSS (Frontend)
React and Next.js offer Server-Side Rendering (SSR) or Static Site Generation (SSG), making it completely trivial to host a high-quality dashboard on Vercel for potential recruiters to evaluate without reading code manually.

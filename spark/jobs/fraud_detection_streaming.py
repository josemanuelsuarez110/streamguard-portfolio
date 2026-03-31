import os
from pyspark.sql import SparkSession
from pyspark.sql.functions import (
    col, from_json, window, current_timestamp, 
    when, count, sum as spark_sum, lit
)
from pyspark.sql.types import StructType, StructField, StringType, DoubleType, TimestampType

# Configuration
KAFKA_BROKER = "kafka:9092"
DB_URL = "jdbc:postgresql://postgres:5432/fraud_db"
DB_PROPERTIES = {
    "user": "airflow",
    "password": "airflow",
    "driver": "org.postgresql.Driver"
}

# Define Schema for the incoming JSON
transaction_schema = StructType([
    StructField("transaction_id", StringType(), True),
    StructField("user_id", StringType(), True),
    StructField("amount", DoubleType(), True),
    StructField("merchant_id", StringType(), True),
    StructField("transaction_time", TimestampType(), True),
    StructField("channel", StringType(), True),
    StructField("currency", StringType(), True)
])

def create_spark_session():
    """Initializes and configures the SparkSession for Kafka and Postgres."""
    return SparkSession.builder \
        .appName("FraudDetectionStreamingApp") \
        .config("spark.jars.packages", "org.apache.spark:spark-sql-kafka-0-10_2.12:3.4.1,org.postgresql:postgresql:42.6.0") \
        .getOrCreate()

def process_fraud_alerts(df):
    """
    Detects fraud based on two rules:
    Rule 1: Transaction amount > 10,000
    Rule 2: (Complex) High velocity. For now, we will just simulate a rule.
    """
    # Simply flag transactions over $10,000 as fraud
    fraud_df = df.filter(col("amount") > 10000.0) \
                 .withColumn("fraud_reason", lit("Amount exceeds threshold ($10,000)")) \
                 .withColumn("detected_at", current_timestamp())

    # Write to Postgres for the Dashboard
    def write_to_postgres(batch_df, batch_id):
        batch_df.select(
            "transaction_id", 
            "user_id", 
            "amount", 
            "fraud_reason", 
            "detected_at"
        ).write \
         .jdbc(url=DB_URL, table="fraud_alerts", mode="append", properties=DB_PROPERTIES)

    query_pg = fraud_df.writeStream \
        .foreachBatch(write_to_postgres) \
        .outputMode("append") \
        .option("checkpointLocation", "/opt/bitnami/spark/jobs/checkpoints/fraud_pg") \
        .start()

    # Also emit to Kafka topic `fraud_alerts` for other microservices
    query_kafka = fraud_df.selectExpr("CAST(transaction_id AS STRING) AS key", "to_json(struct(*)) AS value") \
        .writeStream \
        .format("kafka") \
        .option("kafka.bootstrap.servers", KAFKA_BROKER) \
        .option("topic", "fraud_alerts") \
        .option("checkpointLocation", "/opt/bitnami/spark/jobs/checkpoints/fraud_kafka") \
        .start()
        
    return query_pg, query_kafka

def process_metrics(df):
    """
    Stateful processing: Aggregates metrics using Tumbling Windows.
    Groups by 1-minute windows to compute total transactions and volume.
    """
    # Add watermark to handle late-arriving data (allow 1 minute delay)
    watermarked_df = df.withWatermark("transaction_time", "1 minute")
    
    metrics_df = watermarked_df \
        .groupBy(window(col("transaction_time"), "1 minute")) \
        .agg(
            count("transaction_id").alias("total_transactions"),
            spark_sum("amount").alias("total_amount")
        ) \
        .select(
            col("window.start").alias("window_start"),
            col("window.end").alias("window_end"),
            col("total_transactions"),
            col("total_amount")
        )

    # Write metrics to Postgres continuously (Update mode allows refreshing the current window)
    def write_metrics_postgres(batch_df, batch_id):
        # In a real scenario for Update mode, doing an Upsert using foreachBatch
        # Here we just append for simplicity in this demo, or rely on Postgres primary key constraints
        # For an exact Upsert in Postgres using PySpark, we usually need a custom function.
        batch_df.write \
         .jdbc(url=DB_URL, table="transaction_metrics", mode="append", properties=DB_PROPERTIES)

    query_metrics = metrics_df.writeStream \
        .foreachBatch(write_metrics_postgres) \
        .outputMode("update") \
        .option("checkpointLocation", "/opt/bitnami/spark/jobs/checkpoints/metrics_pg") \
        .start()
        
    return query_metrics

if __name__ == "__main__":
    spark = create_spark_session()
    spark.sparkContext.setLogLevel("WARN")
    
    print("🚀 Starting Spark Structured Streaming Pipeline...")

    # Read from Kafka
    raw_stream_df = spark.readStream \
        .format("kafka") \
        .option("kafka.bootstrap.servers", KAFKA_BROKER) \
        .option("subscribe", "transactions_raw") \
        .option("startingOffsets", "latest") \
        .load()

    # Parse JSON
    parsed_df = raw_stream_df.selectExpr("CAST(value AS STRING)") \
        .select(from_json(col("value"), transaction_schema).alias("data")) \
        .select("data.*")

    # Pipeline 1: Detect Fraud
    q1_pg, q1_kafka = process_fraud_alerts(parsed_df)
    
    # Pipeline 2: Compute Metrics
    q2_metrics = process_metrics(parsed_df)
    
    print("✅ All streams started. Awaiting termination...")
    spark.streams.awaitAnyTermination()

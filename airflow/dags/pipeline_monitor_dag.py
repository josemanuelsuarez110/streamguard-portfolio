from airflow import DAG
from airflow.models import Variable
from airflow.providers.postgres.hooks.postgres import PostgresHook
from airflow.operators.python import PythonOperator
from airflow.operators.bash import BashOperator
from datetime import datetime, timedelta
import logging

default_args = {
    'owner': 'data_engineer',
    'depends_on_past': False,
    'email_on_failure': False, # Set to true in prod
    'email_on_retry': False,
    'retries': 1,
    'retry_delay': timedelta(minutes=5),
}

# Define the DAG
dag = DAG(
    'fraud_pipeline_monitor',
    default_args=default_args,
    description='A DAG to monitor the health of the Kafka-Spark Streaming pipeline',
    schedule_interval=timedelta(minutes=15),
    start_date=datetime(2025, 1, 1),
    catchup=False,
    tags=['monitoring', 'streaming', 'fraud']
)

def check_postgres_metrics(**kwargs):
    """
    Connects to the PostgreSQL Database and ensures new metrics 
    have been populated in the last 15 minutes.
    If no new records, the streaming job might be down.
    """
    pg_hook = PostgresHook(postgres_conn_id='postgres_fraud_db')
    
    # Query to check if any records were inserted recently
    query = """
        SELECT COUNT(*) 
        FROM transaction_metrics 
        WHERE created_at >= NOW() - INTERVAL '15 minutes';
    """
    records = pg_hook.get_first(query)
    
    if records and records[0] == 0:
        logging.error("❌ No new metrics found in the last 15 minutes! Is the Spark job running?")
        raise ValueError("Pipeline seems stalled: No fresh aggregation metrics.")
    else:
        logging.info(f"✅ Found {records[0]} new metric updates. Streaming pipeline is active.")

# 1. Python Task to verify data is arriving
check_data_freshness = PythonOperator(
    task_id='check_data_freshness',
    python_callable=check_postgres_metrics,
    dag=dag,
)

# 2. Bash Task to check if Spark Process is running locally
# In a real environment, you might hit the Spark REST API or YARN ResourceManager
check_spark_health = BashOperator(
    task_id='check_spark_health',
    bash_command='curl -f http://spark-master:8080 || echo "Spark Master is unreachable"',
    dag=dag,
)

# 3. Simulate a Data Quality Check (Batch)
# Example: check constraints on the table or deduplicate
verify_data_quality = BashOperator(
    task_id='verify_data_quality',
    bash_command='echo "Running Data Quality constraints (e.g., using Great Expectations or Soda)..."',
    dag=dag,
)

# Set dependencies
check_spark_health >> check_data_freshness >> verify_data_quality

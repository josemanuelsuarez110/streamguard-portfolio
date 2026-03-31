import json
import time
import random
import uuid
from datetime import datetime
from kafka import KafkaProducer
from faker import Faker

# Initialize Faker
fake = Faker()

# Kafka Configuration
KAFKA_BROKER = 'localhost:9092'
TOPIC_NAME = 'transactions_raw'

# Create Kafka Producer
try:
    producer = KafkaProducer(
        bootstrap_servers=[KAFKA_BROKER],
        value_serializer=lambda x: json.dumps(x).encode('utf-8')
    )
    print(f"✅ Connected to Kafka Broker at {KAFKA_BROKER}")
except Exception as e:
    print(f"❌ Failed to connect to Kafka: {e}")
    exit(1)

def generate_transaction():
    """Generates a random transaction with occasional fraud patterns."""
    user_id = f"user_{random.randint(1, 1000)}"
    
    # Introduce fraud: 5% chance of a high-value transaction
    is_fraudulent_attempt = random.random() < 0.05
    amount = round(random.uniform(10.0, 500.0), 2)
    
    if is_fraudulent_attempt:
        amount = round(random.uniform(5000.0, 15000.0), 2)
        
    transaction = {
        "transaction_id": str(uuid.uuid4()),
        "user_id": user_id,
        "amount": amount,
        "merchant_id": f"merchant_{random.randint(1, 50)}",
        "transaction_time": datetime.utcnow().isoformat(),
        # Simulating a physical or online POS
        "channel": random.choice(["online", "in-store", "app"]),
        "currency": "USD"
    }
    return transaction

def stream_data():
    """Streams data to Kafka indefinitely."""
    print(f"🚀 Starting to stream transactions to topic: {TOPIC_NAME}")
    
    try:
        while True:
            transaction = generate_transaction()
            
            # Send to Kafka
            producer.send(TOPIC_NAME, value=transaction)
            
            # Print for logging
            print(f"Sent: {transaction['transaction_id']} | User: {transaction['user_id']} | Amount: ${transaction['amount']}")
            
            # Sleep logic to simulate real-world spikes
            if random.random() < 0.1:
                # 10% chance of a burst of data
                time.sleep(random.uniform(0.01, 0.05))
            else:
                time.sleep(random.uniform(0.1, 1.0))
                
    except KeyboardInterrupt:
        print("\n🛑 Streaming stopped by user.")
    finally:
        producer.close()
        print("Kafka producer closed.")

if __name__ == "__main__":
    stream_data()

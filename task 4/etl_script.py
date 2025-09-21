
import os
import logging
import sqlite3
import pandas as pd
from datetime import datetime, timedelta
import json 
import sys

# Configure logging to show informative messages
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

def main():
    """
    Main function to orchestrate the ETL process.
    """
    try:
        logger.info("Starting SIMULATED ETL process for model monitoring data.")
        
        # --- EXTRACT PHASE ---
        logger.info("Beginning Extract phase...")
        # Define a time window 
        end_time = datetime.now()
        start_time = end_time - timedelta(hours=24)
        
        # Extract data from the CSV file (our fake source)
        source_data_df = extract_data_from_source(start_time, end_time)
        
        if source_data_df.empty:
            logger.info("No new data found for the specified time window. Exiting.")
            return
        
        logger.info(f"Successfully extracted {len(source_data_df)} records from CSV.")
        
        # --- TRANSFORM PHASE ---
        logger.info("Beginning Transform phase...")
        transformed_data_df = transform_data(source_data_df)
        logger.info(f"Transformed {len(transformed_data_df)} records.")
        
        # --- LOAD PHASE ---
        logger.info("Beginning Load phase...")
        # Load the data into a SQLite database (our fake target)
        load_data_to_target(transformed_data_df)
        
        logger.info("ETL process completed successfully!")
        logger.info("Check the folder for the new 'monitoring_db.db' SQLite database file.")
        
    except Exception as e:
        logger.error(f"ETL process failed with error: {str(e)}", exc_info=True)
        sys.exit(1)

def extract_data_from_source(start_dt, end_dt):
    """
    Simulates extracting data by reading from a local CSV file instead of a real database.
    Filters data based on the feedback timestamp.
    """
    try:
        # Read the entire CSV file
        df = pd.read_csv('source_data.csv')
        
        # Convert string timestamps to datetime objects so we can filter them
        df['feedback_timestamp'] = pd.to_datetime(df['feedback_timestamp'])
        
        # Simulate a database query by filtering for the last 24 hours
        filtered_df = df[(df['feedback_timestamp'] >= start_dt) & (df['feedback_timestamp'] <= end_dt)]
        
        return filtered_df
        
    except FileNotFoundError:
        logger.error("ERROR: The 'source_data.csv' file was not found. Please create it.")
        raise
    except Exception as e:
        logger.error(f"Failed to extract data from CSV: {e}")
        raise e

def transform_data(raw_df):
    """
    Cleans and transforms the extracted data for the monitoring schema.
    """
    df = raw_df.copy()
    
    # 1. Convert timestamps
    df['inference_timestamp'] = pd.to_datetime(df['inference_timestamp'])
    df['feedback_timestamp'] = pd.to_datetime(df['feedback_timestamp'])
    
    # 2. Calculate feedback latency (a useful metric for monitoring)
    df['feedback_latency_seconds'] = (df['feedback_timestamp'] - df['inference_timestamp']).dt.total_seconds()
    
    # 3. Parse the JSON prediction string and extract the top confidence score
    def get_top_confidence(prediction_str):
        try:
            pred_dict = json.loads(prediction_str.replace("'", "\"")) # Convert to valid JSON
            return max(pred_dict.values())
        except:
            return None
    
    df['confidence_score'] = df['prediction'].apply(get_top_confidence)
    
    # 4. Simple check
    def get_accuracy(row):
        pred_dict = json.loads(row['prediction'].replace("'", "\""))
        predicted_label = max(pred_dict, key=pred_dict.get)
        return 1 if predicted_label == row['true_label'] else 0
    
    df['is_correct'] = df.apply(get_accuracy, axis=1)
    
    # 5. Select and rename columns for the target schema
    final_df = df[[
        'inference_id', 
        'model_version', 
        'inference_timestamp',
        'true_label', 
        'confidence_score',
        'feedback_latency_seconds',
        'is_correct'
    ]].rename(columns={'true_label': 'actual_label'})
    
    return final_df

def load_data_to_target(transformed_df):
    """
    Simulates loading by creating a SQLite database file and inserting the data.
    """
    # Connect to a SQLite database
    conn = sqlite3.connect('monitoring_db.db')
    cursor = conn.cursor()
    
    # Create the target table if it doesn't exist
    create_table_sql = """
    CREATE TABLE IF NOT EXISTS monitoring_accuracy_metrics (
        inference_id INTEGER PRIMARY KEY,
        model_version TEXT,
        inference_timestamp TIMESTAMP,
        actual_label TEXT,
        confidence_score REAL,
        feedback_latency_seconds REAL,
        is_correct INTEGER
    );
    """
    cursor.execute(create_table_sql)
    
    # Convert DataFrame to a list of tuples for insertion
    data_to_insert = list(transformed_df.itertuples(index=False, name=None))
    
    # SQL Insert statement
    insert_sql = """
    INSERT OR REPLACE INTO monitoring_accuracy_metrics 
    (inference_id, model_version, inference_timestamp, actual_label, confidence_score, feedback_latency_seconds, is_correct)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    """
    
    # Insert all rows
    cursor.executemany(insert_sql, data_to_insert)
    
    # Commit the transaction and close the connection
    conn.commit()
    conn.close()
    
    logger.info(f"Loaded {len(transformed_df)} records into SQLite database 'monitoring_db.db'.")

if __name__ == "__main__":
    main()
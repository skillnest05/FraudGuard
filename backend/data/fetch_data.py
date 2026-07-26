import os
import urllib.request
import pandas as pd

DATASET_URL = "https://storage.googleapis.com/download.tensorflow.org/data/creditcard.csv"
DATA_DIR = os.path.dirname(os.path.abspath(__file__))
FILE_PATH = os.path.join(DATA_DIR, "creditcard.csv")

def fetch_creditcard_dataset():
    """Downloads the real European Credit Card Fraud Dataset (284,807 transactions) if not already present."""
    if os.path.exists(FILE_PATH):
        print(f"[+] Dataset already present at: {FILE_PATH}")
        df = pd.read_csv(FILE_PATH)
        print(f"[+] Dataset shape: {df.shape}")
        print(f"[+] Fraud transactions (Class=1): {df['Class'].sum()} / {len(df)} ({df['Class'].mean()*100:.3f}%)")
        return FILE_PATH

    print(f"[*] Downloading real credit card fraud dataset from {DATASET_URL}...")
    try:
        urllib.request.urlretrieve(DATASET_URL, FILE_PATH)
        print(f"[+] Download complete! Saved to {FILE_PATH}")
        df = pd.read_csv(FILE_PATH)
        print(f"[+] Verified shape: {df.shape}")
        print(f"[+] Fraud count: {df['Class'].sum()} / {len(df)}")
        return FILE_PATH
    except Exception as e:
        print(f"[!] Error downloading dataset: {e}")
        raise e

if __name__ == "__main__":
    fetch_creditcard_dataset()

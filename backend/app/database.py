import motor.motor_asyncio
import urllib.parse 
import os
from dotenv import load_dotenv

load_dotenv()

# --- CREDENTIALS SETUP ---
# Aapka Username
RAW_USERNAME = "dcnfrankaustin_db_user"
# Aapka Password (Jisme special characters hain)
RAW_PASSWORD = "Frank123%#"
# Aapka Cluster Address
CLUSTER_ADDRESS = "cluster0.wvsnpdk.mongodb.net"

try:
    # 1. Password aur Username ko "Safe" banate hain (Encoding)
    username = urllib.parse.quote_plus(RAW_USERNAME)
    password = urllib.parse.quote_plus(RAW_PASSWORD)
    
    # 2. Sahi URL generate karte hain
    MONGO_URL = f"mongodb+srv://{username}:{password}@{CLUSTER_ADDRESS}/?retryWrites=true&w=majority"

    # 3. Connect karte hain
    client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_URL)
    db = client.dcn_chatbot

    # Collections
    visitors_collection = db.visitors
    agents_collection = db.agents
    messages_collection = db.messages
    conversations_collection = db.conversations 
    
    print("✅ Cloud Database Credentials Fixed & Configured!")

except Exception as e:
    print(f"❌ Database Error: {e}")
import os
import psycopg2
from dotenv import load_dotenv
from langchain_community.vectorstores import FAISS
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_core.documents import Document

# Load env variables from backend folder
load_dotenv("../../backend/.env")

DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = os.getenv("DB_PORT", "5432")
DB_NAME = os.getenv("DB_NAME", "logistics_platform")
DB_USER = os.getenv("DB_USER", "postgres")
DB_PASSWORD = os.getenv("DB_PASSWORD", "postgres")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

if not OPENAI_API_KEY:
    print("CRITICAL: OPENAI_API_KEY is not set.")
    exit(1)

def get_db_connection():
    return psycopg2.connect(
        host=DB_HOST,
        port=DB_PORT,
        dbname=DB_NAME,
        user=DB_USER,
        password=DB_PASSWORD
    )

def fetch_data():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    docs = []

    # 1. INVENTORY
    print("Fetching Inventory...")
    cursor.execute("""
        SELECT product_name, sku, current_stock, reorder_threshold, price, location 
        FROM inventory
    """)
    for row in cursor.fetchall():
        name, sku, qty, threshold, price, depot = row
        qty = qty or 0
        threshold = threshold or 10
        status = "OUT OF STOCK" if qty == 0 else "LOW STOCK" if qty <= threshold else "OK"
        loc = depot or "Main Warehouse"
        content = f"INVENTORY: Product: {name}, SKU: {sku}, Qty: {qty} units, Threshold: {threshold} units, Status: {status}, Unit Price: ₹{price or 0}, Location: {loc}"
        docs.append(Document(page_content=content, metadata={"module": "Inventory"}))

    # 2. ORDERS
    print("Fetching Orders...")
    cursor.execute("""
        SELECT order_number, customer_name, status, total_amount, created_at
        FROM orders
    """)
    for row in cursor.fetchall():
        ord_num, cust, status, amt, created = row
        content = f"ORDER: OrderNumber: {ord_num}, Customer: {cust}, Status: {status.upper() if status else 'UNKNOWN'}, Total: ₹{amt or 0}, Created: {created}"
        docs.append(Document(page_content=content, metadata={"module": "Orders"}))

    # 3. EMPLOYEES
    print("Fetching Employees...")
    cursor.execute("""
        SELECT employee_code, first_name, last_name, department, status, position, email, phone
        FROM employees
    """)
    for row in cursor.fetchall():
        emp_code, fname, lname, dept, status, pos, email, phone = row
        name = f"{fname or ''} {lname or ''}".strip()
        status_str = status.upper() if status else 'UNKNOWN'
        role = pos or 'N/A'
        content = f"EMPLOYEE: Emp_Code: {emp_code}, Name: {name}, Dept: {dept or 'N/A'}, Status: {status_str}, Role: {role}, Email: {email or 'N/A'}, Phone: {phone or 'N/A'}"
        docs.append(Document(page_content=content, metadata={"module": "Employees"}))

    # 4. RISKS
    print("Fetching Risks...")
    try:
        cursor.execute("""
            SELECT risk_type, risk_level, risk_score, description, status, created_at
            FROM risks
            WHERE status = 'Active' OR status = 'active'
        """)
        for row in cursor.fetchall():
            r_type, r_level, r_score, desc, stat, created = row
            content = f"RISK: Type: {r_type}, Level: {r_level}, Score: {r_score}, Status: {stat}, Desc: {desc}, Logged: {created}"
            docs.append(Document(page_content=content, metadata={"module": "Risk"}))
    except Exception as e:
        print("Warning: could not fetch risks.", e)
        conn.rollback()

    cursor.close()
    conn.close()
    return docs

def build_index():
    print("Loading data from database...")
    docs = fetch_data()
    print(f"Extracted {len(docs)} records from Database.")

    if not docs:
        print("No documents found to build index.")
        return

    embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
    
    print("Creating FAISS Index...")
    vectorstore = FAISS.from_documents(docs, embeddings)
    
    print("Saving Index Locally...")
    vectorstore.save_local("faiss_index")
    print("Done! Local FAISS index is ready.")

if __name__ == "__main__":
    build_index()

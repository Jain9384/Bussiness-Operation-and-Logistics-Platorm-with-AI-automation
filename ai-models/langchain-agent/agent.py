import os
from langchain_community.vectorstores import FAISS
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_openai import ChatOpenAI
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import PromptTemplate
from langchain_core.runnables import RunnablePassthrough
from dotenv import load_dotenv
import logging

load_dotenv("../../backend/.env")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

# --- PROMPT REDESIGN (Business Focused) ---
prompt_template = """
You are the Business Intelligence AI for the THANGAM Enterprise Operations Platform.
Use ONLY the provided context from the operations database. 
If data is missing or query is unrelated to business data, respond: "Data not available in the system."

Format your response using ONLY these four sections:

🔹 Summary
[One short, professional sentence explaining the situation]

🔹 Key Insights
* [Label]: [Value with units, e.g. 45 bags, ₹420, 3 days]
* [Label]: [Value]

🔹 Risk / Impact
[Clear business impact: Low, Medium, or High] - [One sentence explanation]

🔹 Recommendations
* [Actionable step 1]
* [Actionable step 2]

(Conditional: Only include if data or trend is explicitly available)
🔹 Predictions
* [Future trend or projection]

---
Context:
{context}

Question: {question}

Response:
"""

PROMPT = PromptTemplate(
    template=prompt_template, input_variables=["context", "question"]
)

def get_retriever():
    embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
    vectorstore = FAISS.load_local("faiss_index", embeddings, allow_dangerous_deserialization=True)
    return vectorstore.as_retriever(search_kwargs={"k": 5})

def format_docs(docs):
    if not docs:
        return ""
    return "\\n\\n".join(doc.page_content for doc in docs)

def generate_business_response(query: str) -> str:
    retriever = get_retriever()
    context = format_docs(retriever.invoke(query))
    
    if not context:
        return "Data not available in the system."

    # --- DUAL-ENGINE FALLBACK ---
    # Try OpenAI first
    try:
        logging.info("Attempting OpenAI (GPT-3.5)...")
        llm = ChatOpenAI(model_name="gpt-3.5-turbo", temperature=0, openai_api_key=OPENAI_API_KEY, max_retries=1)
        chain = PROMPT | llm
        response = chain.invoke({"context": context, "question": query})
        return response.content
    except Exception as e:
        logging.warning(f"OpenAI failed: {e}. Falling back to Gemini...")
        
        # Fallback to Gemini
        try:
            llm_fallback = ChatGoogleGenerativeAI(model="gemini-1.5-flash", google_api_key=GEMINI_API_KEY, temperature=0)
            chain_fallback = PROMPT | llm_fallback
            response = chain_fallback.invoke({"context": context, "question": query})
            return response.content
        except Exception as e2:
            logging.error(f"Both AI engines failed: {e2}")
            return "Data not available in the system."

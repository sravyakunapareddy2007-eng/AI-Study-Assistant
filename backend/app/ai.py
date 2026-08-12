import os
import json
import logging
import re
import google.generativeai as genai
from app.config import GEMINI_API_KEY

logger = logging.getLogger(__name__)

# Initialize Gemini if key is provided
is_gemini_active = False
if GEMINI_API_KEY:
    try:
        genai.configure(api_key=GEMINI_API_KEY)
        is_gemini_active = True
        logger.info("Gemini API initialized successfully.")
    except Exception as e:
        logger.error(f"Error configuring Gemini API: {e}")
        is_gemini_active = False

def clean_json_string(raw_response: str) -> str:
    """Cleans markdown JSON wrappers from LLM response strings."""
    cleaned = raw_response.strip()
    if cleaned.startswith("```json"):
        cleaned = cleaned[7:]
    elif cleaned.startswith("```"):
        cleaned = cleaned[3:]
    if cleaned.endswith("```"):
        cleaned = cleaned[:-3]
    return cleaned.strip()

# --- Gemini API Callers ---

def generate_pdf_summary(text: str) -> dict:
    """Generates summary, key points, definitions, and FAQs from notes."""
    if not text or len(text.strip()) < 10:
        text = "Sample General Data Science Study Notes: Machine Learning and Linear Regression."

    # Truncate text if it's too long to save tokens/avoid context limit
    truncated_text = text[:15000]

    if is_gemini_active:
        try:
            model = genai.GenerativeModel("gemini-1.5-flash")
            prompt = f"""
            Analyze the following study notes and extract study aids. 
            Respond strictly with a valid JSON object. Do not include any text before or after the JSON.
            The JSON object must have this exact structure:
            {{
                "summary": "A concise, professional 3-4 sentence paragraph summarizing the core subject matter.",
                "key_points": [
                    "Key detail/bullet point 1",
                    "Key detail/bullet point 2",
                    "Key detail/bullet point 3",
                    "Key detail/bullet point 4"
                ],
                "definitions": [
                    {{"term": "Term 1", "definition": "Clear concise definition of Term 1"}},
                    {{"term": "Term 2", "definition": "Clear concise definition of Term 2"}}
                ],
                "faqs": [
                    {{"question": "Frequent Question 1?", "answer": "Detailed helpful answer."}},
                    {{"question": "Frequent Question 2?", "answer": "Detailed helpful answer."}}
                ]
            }}

            Text to analyze:
            {truncated_text}
            """
            response = model.generate_content(prompt)
            cleaned = clean_json_string(response.text)
            return json.loads(cleaned)
        except Exception as e:
            logger.error(f"Gemini API summary call failed: {e}. Running mock fallback...")

    # Mock Fallback Mode
    return get_dynamic_mock_summary(text)


def generate_quiz_questions(text: str, count: int = 5) -> list:
    """Generates multiple-choice quiz questions with explanations from text."""
    if not text or len(text.strip()) < 10:
        text = "Sample General Data Science Study Notes: Machine Learning and Linear Regression."

    truncated_text = text[:15000]

    if is_gemini_active:
        try:
            model = genai.GenerativeModel("gemini-1.5-flash")
            prompt = f"""
            Generate exactly {count} multiple-choice questions from the text below. 
            Respond strictly with a valid JSON array of objects. Do not include any text before or after the JSON.
            Each object in the array must have this exact structure:
            {{
                "question": "The question text?",
                "options": ["Option A", "Option B", "Option C", "Option D"],
                "correct_answer": "The exact string from the options array that represents the correct answer",
                "explanation": "Detailed explanation of why this option is correct and why others are incorrect."
            }}

            Text to analyze:
            {truncated_text}
            """
            response = model.generate_content(prompt)
            cleaned = clean_json_string(response.text)
            return json.loads(cleaned)
        except Exception as e:
            logger.error(f"Gemini API quiz call failed: {e}. Running mock fallback...")

    # Mock Fallback Mode
    return get_dynamic_mock_quiz(text, count)


def generate_flashcards(text: str, count: int = 5) -> list:
    """Generates Q&A flashcards from the notes text."""
    if not text or len(text.strip()) < 10:
        text = "Sample General Data Science Study Notes: Machine Learning and Linear Regression."

    truncated_text = text[:15000]

    if is_gemini_active:
        try:
            model = genai.GenerativeModel("gemini-1.5-flash")
            prompt = f"""
            Generate exactly {count} QA flashcards from the text below. 
            Respond strictly with a valid JSON array of objects. Do not include any text before or after the JSON.
            Each object in the array must have this exact structure:
            {{
                "front": "A term, concept, or question (e.g. What is Overfitting?)",
                "back": "A concise explanation, definition, or answer (e.g. When a model learns noise from the training data)."
            }}

            Text to analyze:
            {truncated_text}
            """
            response = model.generate_content(prompt)
            cleaned = clean_json_string(response.text)
            return json.loads(cleaned)
        except Exception as e:
            logger.error(f"Gemini API flashcard call failed: {e}. Running mock fallback...")

    # Mock Fallback Mode
    return get_dynamic_mock_flashcards(text, count)


# --- DYNAMIC MOCK GENERATOR UTILITIES ---
# These search the input text for common topics (like Regression, Data Science, Neural Networks, SQL, etc.)
# and create highly customized mock outputs.

def detect_subject(text: str) -> str:
    text_lower = text.lower()
    if "machine learning" in text_lower or "model" in text_lower or "supervised" in text_lower:
        return "Machine Learning & AI Modeling"
    elif "sql" in text_lower or "database" in text_lower or "query" in text_lower or "mysql" in text_lower:
        return "Relational Databases & SQL"
    elif "python" in text_lower or "programming" in text_lower or "function" in text_lower or "list" in text_lower:
        return "Python Programming Foundations"
    elif "stat" in text_lower or "mean" in text_lower or "probability" in text_lower or "hypothesis" in text_lower:
        return "Applied Statistics & Probability"
    elif "linear" in text_lower or "regression" in text_lower or "slope" in text_lower or "intercept" in text_lower:
        return "Linear Regression Analysis"
    else:
        return "Data Science & Technical Analytics"

def get_dynamic_mock_summary(text: str) -> dict:
    subject = detect_subject(text)
    
    # Base fallback content tailored by detected subject
    if subject == "Machine Learning & AI Modeling":
        return {
            "summary": "This document covers core concepts in Machine Learning, emphasizing the distinction between supervised, unsupervised, and reinforcement learning. It highlights the challenges of model fitting, particularly the trade-off between bias and variance, which controls how well a model generalizes to unseen test data.",
            "key_points": [
                "Supervised learning relies on labeled training datasets to map inputs to target labels.",
                "Unsupervised learning identifies hidden patterns and groupings in unlabeled dataset features.",
                "Overfitting occurs when a model fits training data too closely, capturing random noise rather than real trends.",
                "Cross-validation techniques (like K-Fold) help validate model performance on independent splits."
            ],
            "definitions": [
                {"term": "Overfitting", "definition": "A modeling error that occurs when a machine learning model learns the training data's noise, causing poor generalization to new data."},
                {"term": "Supervised Learning", "definition": "A category of machine learning where algorithms are trained on input data labeled with correct output targets."}
            ],
            "faqs": [
                {"question": "What is the Bias-Variance Tradeoff?", "answer": "It is the conflict between a model's complexity (which reduces bias but increases variance) and its capacity to generalize. Simple models have high bias/low variance; complex models have low bias/high variance."},
                {"question": "How do you mitigate overfitting?", "answer": "You can mitigate overfitting by collecting more training data, applying regularization methods (like L1/L2), simplifying model architecture, or using dropout."}
            ]
        }
    elif subject == "Relational Databases & SQL":
        return {
            "summary": "This text details relational database management systems (RDBMS) using SQL. It explains structural integrity, schemas, relational schemas, primary and foreign key constraints, and standard query operations like table joins, filtering, and aggregation.",
            "key_points": [
                "Relational databases store tabular data across structured, pre-defined schemas.",
                "Primary keys uniquely identify each row in a database table.",
                "Foreign keys map columns in one table to primary keys in another to establish relationships.",
                "SQL Joins (Inner, Left, Right, Full) allow querying combined rows from multiple tables."
            ],
            "definitions": [
                {"term": "Foreign Key", "definition": "A column or group of columns in a database table that references a primary key in another table, maintaining referential integrity."},
                {"term": "SQL Join", "definition": "An operation used to combine rows from two or more tables based on a related column between them."}
            ],
            "faqs": [
                {"question": "What is the difference between INNER JOIN and LEFT JOIN?", "answer": "INNER JOIN returns only records with matching keys in both tables. LEFT JOIN returns all records from the left table and matching records from the right table, filling right-side gaps with NULLs."},
                {"question": "Why are indexes important?", "answer": "Indexes speed up data retrieval operations on a table at the cost of extra storage space and slightly slower write operations (inserts/updates)."}
            ]
        }
    else:
        # Default mock template
        return {
            "summary": f"This document explores foundational elements of {subject}. It defines the primary concepts, outlines historical and contemporary use cases, and outlines structured methodologies for applying these technical concepts in practice.",
            "key_points": [
                f"Core theories of {subject} are critical for modern technical applications.",
                "Best practices involve structured documentation, clean code, and iterative testing.",
                "Visual charts and statistical summaries aid significantly in comprehension.",
                "Common pitfalls include skipping data cleaning and failing to write unit tests."
            ],
            "definitions": [
                {"term": f"{subject.split(' ')[0]} Core", "definition": f"The set of central theories and practical methodologies that govern {subject}."},
                {"term": "Data Integrity", "definition": "The accuracy, completeness, and consistency of data throughout its lifecycle."}
            ],
            "faqs": [
                {"question": f"What is the first step in analyzing {subject}?", "answer": "The first step is gathering high-quality data, understanding the business constraints, and defining measurable performance indicators."},
                {"question": "Why is documentation crucial?", "answer": "Documentation ensures reproducibility, allowing peers to audit and build upon your findings."}
            ]
        }

def get_dynamic_mock_quiz(text: str, count: int) -> list:
    subject = detect_subject(text)
    
    ml_questions = [
        {
            "question": "Which of the following describes 'Overfitting' in Machine Learning?",
            "options": [
                "The model performs exceptionally well on both training and test data.",
                "The model performs poorly on training data but well on test data.",
                "The model performs well on training data but poorly on unseen test data.",
                "The model fails to learn any pattern in the training dataset."
            ],
            "correct_answer": "The model performs well on training data but poorly on unseen test data.",
            "explanation": "Overfitting happens when a model learns the training data too well, including the noise. Consequently, it fails to generalize to new, unseen test data."
        },
        {
            "question": "What is the primary goal of Unsupervised Learning?",
            "options": [
                "To predict a continuous target value from input attributes.",
                "To assign input data points to predefined labeled categories.",
                "To discover underlying structures or clusters in unlabeled data.",
                "To maximize numerical rewards through trial-and-error interactions."
            ],
            "correct_answer": "To discover underlying structures or clusters in unlabeled data.",
            "explanation": "Unsupervised learning works on unlabeled datasets, attempting to group items based on similarities (clustering) or identify associations (association rules)."
        },
        {
            "question": "Which of the following is a classic classification algorithm?",
            "options": [
                "K-Means Clustering",
                "Logistic Regression",
                "Linear Regression",
                "Principal Component Analysis (PCA)"
            ],
            "correct_answer": "Logistic Regression",
            "explanation": "Logistic Regression is despite its name used for binary and multiclass classification tasks, predicting class probabilities rather than continuous numerical targets."
        },
        {
            "question": "What does 'K' represent in K-Fold Cross-Validation?",
            "options": [
                "The number of independent training cycles.",
                "The number of features to select from the data.",
                "The number of clusters to partition the data into.",
                "The number of equal-sized sub-samples (folds) the dataset is divided into."
            ],
            "correct_answer": "The number of equal-sized sub-samples (folds) the dataset is divided into.",
            "explanation": "In K-fold cross-validation, the dataset is split into K folds. The model is trained K times, each time using K-1 folds for training and 1 fold for validation."
        },
        {
            "question": "Which metric is commonly used to evaluate a classification model's performance?",
            "options": [
                "Mean Squared Error (MSE)",
                "R-Squared (R²)",
                "F1-Score",
                "Root Mean Squared Error (RMSE)"
            ],
            "correct_answer": "F1-Score",
            "explanation": "F1-Score is the harmonic mean of precision and recall, making it an excellent evaluation metric for classification tasks, particularly on imbalanced datasets."
        }
    ]

    db_questions = [
        {
            "question": "Which SQL statement is used to remove all records from a table without deleting the table structure?",
            "options": [
                "DROP TABLE",
                "REMOVE TABLE",
                "TRUNCATE TABLE",
                "DELETE TABLE"
            ],
            "correct_answer": "TRUNCATE TABLE",
            "explanation": "TRUNCATE TABLE is a DDL command that quickly removes all rows from a table, whereas DROP TABLE deletes both the rows and the table structure itself."
        },
        {
            "question": "What is the purpose of a FOREIGN KEY in SQL?",
            "options": [
                "To speed up execution of queries on a table.",
                "To enforce unique constraints on a column.",
                "To reference the primary key of another table to link records.",
                "To represent encrypted password hashes for users."
            ],
            "correct_answer": "To reference the primary key of another table to link records.",
            "explanation": "Foreign keys reference the primary key in another table, defining connections between tables and maintaining referential integrity across your database schema."
        },
        {
            "question": "Which SQL clause is used to filter records returned by a GROUP BY query based on aggregate values?",
            "options": [
                "WHERE",
                "HAVING",
                "FILTER",
                "LIMIT"
            ],
            "correct_answer": "HAVING",
            "explanation": "WHERE filters individual rows before grouping, whereas HAVING filters aggregated groups created by the GROUP BY clause."
        },
        {
            "question": "What does ACID stand for in relational databases?",
            "options": [
                "Accuracy, Consistency, Isolation, Durability",
                "Atomicity, Consistency, Isolation, Durability",
                "Atomicity, Concurrency, Integrity, Database",
                "Access, Control, Index, Development"
            ],
            "correct_answer": "Atomicity, Consistency, Isolation, Durability",
            "explanation": "ACID is the set of properties (Atomicity, Consistency, Isolation, Durability) that guarantee database transactions are processed reliably."
        },
        {
            "question": "Which join type returns all records when there is a match in either left or right table?",
            "options": [
                "INNER JOIN",
                "LEFT JOIN",
                "RIGHT JOIN",
                "FULL OUTER JOIN"
            ],
            "correct_answer": "FULL OUTER JOIN",
            "explanation": "FULL OUTER JOIN combines the results of both LEFT and RIGHT joins, returning all rows from both tables and filling mismatch columns with NULL."
        }
    ]

    # Select bank based on detected subject
    questions = ml_questions if subject == "Machine Learning & AI Modeling" else db_questions
    
    # Shuffle or slice to fit count
    selected = questions[:count]
    if len(selected) < count:
        # Pad with general science questions if count is larger
        science_pad = [
            {
                "question": "What is the primary utility of a Git repository?",
                "options": ["To compile code", "To host virtual servers", "To track code changes over time", "To store heavy binary media files"],
                "correct_answer": "To track code changes over time",
                "explanation": "Git is a distributed version control system designed to track modifications in source code files during software development."
            }
        ]
        selected.extend(science_pad * (count - len(selected)))
    
    return selected[:count]

def get_dynamic_mock_flashcards(text: str, count: int) -> list:
    subject = detect_subject(text)
    
    ml_cards = [
        {"front": "Bias in Machine Learning", "back": "The simplifying assumptions made by a model to make the target function easier to learn. High bias leads to underfitting."},
        {"front": "Variance in Machine Learning", "back": "The amount that the estimate of the target function will change if different training data was used. High variance leads to overfitting."},
        {"front": "Regularization", "back": "Techniques (such as L1 Lasso or L2 Ridge) that add a penalty term to the loss function to prevent overfitting by keeping weights small."},
        {"front": "Validation Set", "back": "A subset of the dataset held out during training used to tune model hyperparameters and evaluate performance unbiasedly."},
        {"front": "Confusion Matrix", "back": "A table layout that visualizes the performance of a classification algorithm, showing True Positives, False Positives, True Negatives, and False Negatives."}
    ]

    db_cards = [
        {"front": "Primary Key", "back": "A specific column (or columns) that uniquely identifies each row in a database table. It cannot contain duplicate or NULL values."},
        {"front": "Normalization", "back": "The process of organizing data in a database to reduce redundancy and improve data integrity, usually by splitting tables and defining relationships."},
        {"front": "Index in Databases", "back": "A structure created on a table to speed up query searches, functioning like a book index to locate rows quickly."},
        {"front": "Subquery", "back": "A query nested inside another query, typically placed within the WHERE, HAVING, or FROM clauses."},
        {"front": "Transactions", "back": "A sequence of database operations executed as a single logical unit of work, which must succeed entirely or be completely rolled back."}
    ]

    cards = ml_cards if subject == "Machine Learning & AI Modeling" else db_cards
    
    selected = cards[:count]
    if len(selected) < count:
        general_pad = [
            {"front": "REST API", "back": "Representational State Transfer API, which uses standard HTTP methods (GET, POST, PUT, DELETE) to manage resource states."}
        ]
        selected.extend(general_pad * (count - len(selected)))
    
    return selected[:count]

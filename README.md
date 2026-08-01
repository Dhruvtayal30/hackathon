# 🌸 Civic Bloom

> **AI-Powered Civic Complaint Management System**


## 🎥 Project Resources

- 📽️ **Project Demo Video and Presentation (PPT)**  
  https://drive.google.com/drive/folders/17nrKTqlZUti3sLvtsEb0IYl9WuLEYURx?usp=sharing

---


Civic Bloom is an AI-powered civic complaint management platform that enables citizens to report municipal issues while intelligently validating, categorizing, prioritizing, routing, and managing complaints using Machine Learning and Large Language Models.

The platform reduces duplicate complaints, improves municipal response time, and provides role-based dashboards for Citizens, Department Officers, and Administrators.

---

# 🚀 Features

## 👤 Citizen Portal

- Register & Login
- Submit complaints with location and image
- AI-powered complaint validation
- AI-based category prediction
- Intelligent priority prediction
- Semantic duplicate detection
- Track complaint status
- View complaint history
- View affected citizens
- Search & filter complaints

---

## 👮 Officer Portal

- Department-specific dashboard
- View assigned complaints
- Search & filter complaints
- Update complaint status
- Add remarks
- View complaint history
- View affected citizens

---

## 🛡️ Admin Portal

- Global dashboard
- Complaint management
- Department reassignment
- Update complaint status
- Delete complaints
- Officer Management (CRUD)
- Department analytics
- Complaint analytics

---

# 🤖 AI Features

- Civic Complaint Validation
- Complaint Category Prediction
- Priority Prediction using XGBoost
- Semantic Duplicate Detection
- Sentiment Analysis
- Google Gemini Image Verification

---

# 🏗️ System Architecture

```
                React + TypeScript + Vite
                         │
                         ▼
                Node.js + Express Backend
                         │
        ┌────────────────┼────────────────┐
        │                │                │
        ▼                ▼                ▼
 PostgreSQL        FastAPI AI       Google Gemini
   Database          Service      Image Verification
```

---

# 🔄 Complaint Workflow

```
Citizen
   │
   ▼
Submit Complaint
(Text + Location + Image)
   │
   ▼
Node.js Backend
   │
   ▼
FastAPI (/analyze)

├── Complaint Validation
├── Category Prediction
├── Priority Prediction
└── Sentiment Analysis

   │
   ▼
Image Verification (Gemini)

   │
   ▼
Duplicate Detection

   │
   ├── Duplicate
   │      │
   │      ├── Link Citizen as Supporter
   │      └── Update Public Impact
   │
   └── New Complaint
          │
          ├── Department Mapping
          ├── Store Complaint
          ├── Status History
          └── Assign Department
```

---

# 🧠 AI Workflow

### Complaint Analysis

- Civic Complaint Validation
- Category Prediction
- Priority Prediction
- Sentiment Analysis

### Duplicate Detection

Uses

- MiniLM Sentence Embeddings
- Cosine Similarity
- Geographic Filtering
- Category Filtering

### Image Verification

Uses

- Google Gemini API

to verify whether the uploaded image genuinely represents the complaint.

---

# 📊 Hybrid AI Complaint Priority Framework (HA-CIPF)

Priority is calculated using multiple AI signals.

- Base Severity (XGBoost)
- Public Impact
- Citizen Distress
- Emergency Keyword Detection

Final Priority Levels

- 🔴 Critical
- 🟠 High
- 🟡 Medium
- 🟢 Low

---

# 🛠️ Tech Stack

## Frontend

- React.js
- TypeScript
- Vite
- Tailwind CSS

## Backend

- Node.js
- Express.js

## Database

- PostgreSQL

## AI

- FastAPI
- MiniLM Sentence Embeddings
- XGBoost
- Sentiment Analysis
- Google Gemini

## Authentication

- JWT
- bcrypt

## File Upload

- Multer

---

# 📁 Project Structure

```
Civic-Bloom
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── uploads/
│   ├── config/
│   └── package.json
│
├── ai-service/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── app.py
│   └── requirements.txt
│
└── README.md
```

---

# 🗄️ Database Schema

Main Tables

- users
- departments
- complaints
- user_complaints
- status_history

---

# 👥 User Roles

### Citizen

- Submit complaints
- Track complaints
- View complaint timeline

### Department Officer

- View department complaints
- Update status
- Add remarks

### Administrator

- Manage complaints
- Manage officers
- Reassign departments
- View analytics

---

# 🔐 Security

- JWT Authentication
- Password Hashing (bcrypt)
- Role-Based Access Control
- Protected APIs
- Image Validation using Gemini

---

# ✨ Key Innovations

- AI-powered complaint validation
- Semantic duplicate detection
- Hybrid AI priority prediction
- AI image verification
- Intelligent department routing
- Single authoritative complaint architecture
- Public impact-based priority escalation
- Complete complaint lifecycle tracking

---

# 📈 Future Enhancements

- Real-time notifications
- Multilingual complaint support
- Smart city IoT integration
- AI chatbot
- Predictive civic analytics
- Officer route optimization
- Citizen reputation system
- Explainable AI (XAI)
- Cloud-native microservices deployment

---

# 👨‍💻 Team

Developed as part of an **AI Hackathon** to build an intelligent civic complaint management platform using Artificial Intelligence, Machine Learning, and modern web technologies.

---

# 📜 License

This project is developed for educational and hackathon purposes.
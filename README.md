<div align="center">
  
<a href="https://git.io/typing-svg"><img src="https://readme-typing-svg.herokuapp.com?font=Fira+Code&weight=600&size=40&duration=4000&pause=1000&color=007BFF&center=true&vCenter=true&width=800&height=80&lines=CargoSetu;AI-Powered+Air+Cargo+Network;Tamper-Evident+Compliance" alt="Typing SVG" /></a>

**Revolutionizing Cross-Border Trade with Real-Time Event Streaming, AI, and Cryptographic Ledgers.**

[![Java](https://img.shields.io/badge/Java-21-orange.svg?style=for-the-badge&logo=java)](https://java.com/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.2-brightgreen.svg?style=for-the-badge&logo=springboot)](https://spring.io/projects/spring-boot)
[![Apache Kafka](https://img.shields.io/badge/Apache_Kafka-Event_Streaming-black.svg?style=for-the-badge&logo=apachekafka)](https://kafka.apache.org/)
[![React](https://img.shields.io/badge/React-18-blue.svg?style=for-the-badge&logo=react)](https://reactjs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-pgvector-blue.svg?style=for-the-badge&logo=postgresql)](https://www.postgresql.org/)

<img src="https://raw.githubusercontent.com/andreasbm/readme/master/assets/lines/rainbow.png" width="100%">

</div>

## 🚀 What is CargoSetu?

Cross-border trade is historically plagued by siloed, paper-based workflows. Determining exact export compliance (like DGFT licenses or SCOMET dual-use controls) and evaluating **Dangerous Goods (DG)** packaging is a highly manual, error-prone process. A single misclassification can lead to massive regulatory fines, grounded aircraft, or catastrophic safety failures mid-flight.

**CargoSetu** is a real-time, event-driven platform that securely unites **Exporters**, **Airlines (GHAs)**, and **Customs Regulators** onto a single network. It uses AI to classify goods, evaluates Dangerous Goods declarations against strict IATA packing instructions, and uses a custom cryptographic hash chain to make every regulatory decision tamper-evident for Customs audits.

---

## 🛠️ Tech Stack

**Backend**
- **Java 21 & Spring Boot 3**: Enterprise-grade, horizontally scalable microservice architecture.
- **Spring AI**: Powers our integration with OpenAI/OpenRouter for zero-shot HS Classification and IATA packaging assessment.
- **Apache Kafka (KRaft mode)**: Decoupled event streaming pushing real-time milestone notifications across the platform.
- **PostgreSQL**: Engineered with a custom blockchain-style SHA-256 ledger to ensure compliance decisions are tamper-evident.
- **Redis**: High-speed caching layer.

**Frontend**
- **React 18 & Vite**: Lightning-fast client-side rendering.
- **TanStack Router**: Type-safe routing for flawless multi-dashboard navigation.
- **TailwindCSS & Shadcn UI**: For a beautiful, responsive, and dynamic user interface.

---

## 📂 Project Directory Structure

```text
CargoSetu/
├── docker-compose.yml           # Infrastructure (Kafka, Postgres, Redis)
├── pom.xml                      # Maven Backend Dependencies
├── src/
│   ├── main/java/com/sankalp/CargoSetu/
│   │   ├── cargoacceptance/     # Airline DG Risk & Notifications logic
│   │   ├── compliance/          # AI SCOMET & Sanctions Rule Engine
│   │   ├── ledger/              # Cryptographic Hash Chaining logic
│   │   └── shipment/            # Core Shipment & Exporter logic
│   └── main/resources/          # Backend configs (application.properties)
│
└── Frontend/air-path-monitor/   # React User Interface
    ├── package.json             # Frontend Dependencies
    ├── vite.config.ts           # Vite Bundler Config
    └── src/
        ├── components/          # Reusable UI widgets & Forms
        ├── lib/                 # API Clients & Types
        └── routes/              # TanStack Routes (Exporter, Airline, Customs)
```

---

## ⚙️ Configuration Setup

Before running the application, you must configure your AI Provider keys so the backend can run classifications and Risk Assessments.

1. **Backend Environment Variables:**
   Open `src/main/resources/application.properties` (or set them directly in your environment):
   ```properties
   # Configure your API keys for Spring AI
   spring.ai.openai.api-key=YOUR_OPENAI_API_KEY
   # If using OpenRouter instead of native OpenAI
   spring.ai.openai.base-url=https://openrouter.ai/api/v1
   ```
2. **Frontend Environment Variables:**
   In `Frontend/air-path-monitor/`, create a `.env` file (if you are connecting to a non-local backend):
   ```env
   VITE_API_BASE_URL=http://localhost:8080/api
   ```

---

## 🏗️ How to Build and Run

### Prerequisites
- **Docker** (Required for spinning up Kafka & Postgres instantly)
- **Java 21 JDK** & **Maven**
- **Node.js** (v18+) & **npm**

### Step 1: Start the Infrastructure
We have bundled Postgres, Redis, and Apache Kafka inside a single `docker-compose.yml`. From the root directory, run:
```bash
docker compose up -d
```
*(Wait 30-45 seconds for Kafka and Postgres to fully initialize).*

### Step 2: Start the Spring Boot Backend
Once the infrastructure is up, launch the Java backend. It will automatically connect to Kafka and run the database migrations:
```bash
mvn clean install -DskipTests
mvn spring-boot:run
```
*(The backend runs on `http://localhost:8080`)*

### Step 3: Start the React Frontend
Open a **new terminal window**, navigate to the frontend directory, install dependencies, and start the Vite dev server:
```bash
cd Frontend/air-path-monitor
npm install
npm run dev
```
*(The frontend runs on `http://localhost:3000`)*

---

## 🧪 Testing & Demo Scenarios

CargoSetu features three live, synchronized dashboards. We highly recommend testing the platform by acting as the **Exporter** in one window, and the **Airline** or **Customs Regulator** in another window to see the real-time Kafka event streaming in action!

For complete step-by-step scripts on how to demo our complex AI features, please see:
- 📦 [Standard & Dangerous Goods Flow (Lithium Batteries)](frontend_testing_guide.md)

---

<div align="center">
<img src="https://raw.githubusercontent.com/andreasbm/readme/master/assets/lines/rainbow.png" width="100%">
  <br>
  <i>Built with ❤️ for the Future of Air Freight</i>
</div>

# 🚀 CargoSetu Free-Tier Deployment Guide

Deploying a complex, event-driven microservice architecture (Spring Boot + Kafka + Postgres + Redis + React) for free requires stitching together a few generous "serverless" cloud providers. 

This guide will walk you through how to deploy the entire CargoSetu platform to the cloud for **$0/month**, which is perfect for your hackathon submission!

---

## 🏗️ The Free-Tier Architecture Stack
1. **Frontend (React/Vite):** [Vercel](https://vercel.com/) (Free forever)
2. **Database (PostgreSQL + pgvector):** [Neon.tech](https://neon.tech/) or [Supabase](https://supabase.com/) (Generous free tier)
3. **Event Streaming (Kafka):** [Upstash](https://upstash.com/) (Serverless Kafka, free tier up to 10k messages/day)
4. **Caching (Redis):** [Upstash](https://upstash.com/) (Serverless Redis, free tier)
5. **Backend (Spring Boot):** [Render.com](https://render.com/) or [Railway.app](https://railway.app/) (Free tier Web Services)

---

## Step 1: Deploy the Database (Postgres)
We need a PostgreSQL database that supports the `pgvector` extension for future AI embeddings.
1. Go to [Neon.tech](https://neon.tech/) and create a free account.
2. Create a new project (Name: `cargosetu-db`, Postgres version: `15+`).
3. Once created, copy the **Connection String** (it looks like `postgres://user:password@ep-cold-surf...neon.tech/neondb`).
4. Save this URL somewhere safe; you will need it for the backend.

## Step 2: Deploy Kafka & Redis
We will use Upstash, which provides fully managed serverless Kafka and Redis that scale to zero (perfect for free tiers).
1. Go to [Upstash](https://upstash.com/) and create a free account.
2. **For Kafka:**
   - Click "Kafka" in the dashboard -> "Create Cluster".
   - Name it `cargosetu-kafka`, select a region close to you, and choose the **Free** plan.
   - Once created, scroll down to the **Properties / Credentials** section. Copy the `bootstrap.servers`, `sasl.username`, and `sasl.password`.
3. **For Redis:**
   - Click "Redis" in the dashboard -> "Create Database".
   - Name it `cargosetu-redis`.
   - Copy the **Redis URL** (starts with `rediss://...`).

## Step 3: Deploy the Backend (Spring Boot)
We will deploy the Java backend using **Render** as a free Web Service.
1. Go to [Render.com](https://render.com/) and link your GitHub account.
2. Click **New +** -> **Web Service**.
3. Select your `CargoSetu` GitHub repository.
4. **Settings:**
   - **Name:** `cargosetu-api`
   - **Environment:** `Docker` (Render will automatically detect your `Dockerfile` if you have one, or you can use `Java`).
   - **Plan:** Free
5. **Environment Variables:** Scroll down to Advanced -> Environment Variables and add the following keys. Replace the values with the credentials you gathered in Steps 1 & 2:
   - `SPRING_DATASOURCE_URL`: `jdbc:postgresql://<your-neon-url>/neondb?sslmode=require`
   - `SPRING_DATASOURCE_USERNAME`: `<neon-username>`
   - `SPRING_DATASOURCE_PASSWORD`: `<neon-password>`
   - `SPRING_KAFKA_BOOTSTRAP_SERVERS`: `<upstash-bootstrap-server>`
   - `SPRING_KAFKA_PROPERTIES_SASL_JAAS_CONFIG`: `org.apache.kafka.common.security.scram.ScramLoginModule required username="<upstash-user>" password="<upstash-password>";`
   - `SPRING_KAFKA_PROPERTIES_SECURITY_PROTOCOL`: `SASL_SSL`
   - `SPRING_KAFKA_PROPERTIES_SASL_MECHANISM`: `SCRAM-SHA-256`
   - `SPRING_REDIS_URL`: `<upstash-redis-url>`
   - `SPRING_AI_OPENAI_API_KEY`: `your-openai-api-key`
6. Click **Create Web Service**. 
   > *Note: Render's free tier can take 3-5 minutes to build a Java application and spin up. It will also "sleep" if inactive for 15 minutes, taking ~45 seconds to wake up on the first request.*
7. Once deployed, copy your new backend URL (e.g., `https://cargosetu-api.onrender.com`).

## Step 4: Deploy the Frontend (React/Vite)
Vercel is the easiest and fastest way to deploy a Vite React app.
1. Go to [Vercel.com](https://vercel.com/) and log in with GitHub.
2. Click **Add New** -> **Project**.
3. Import your `CargoSetu` GitHub repository.
4. **Configure Project:**
   - **Framework Preset:** Vite
   - **Root Directory:** Edit this and select `Frontend/air-path-monitor`
   - **Environment Variables:** 
     - Key: `VITE_API_BASE_URL`
     - Value: `https://cargosetu-api.onrender.com/api` *(Your Render backend URL from Step 3)*
5. Click **Deploy**.
6. Within 60 seconds, Vercel will build your frontend and give you a live, free `your-app.vercel.app` domain!

---

## 🎉 You're Live!
Your full platform is now deployed entirely on free cloud infrastructure:
- Go to your Vercel URL to access the Frontend.
- It will securely talk to your Render backend.
- The backend handles compliance, stores the cryptographic ledger in Neon Postgres, and streams real-time events through Upstash Kafka.

*Pro-tip for the Hackathon Judges: Put both your Vercel Frontend URL and your GitHub Repo URL at the very top of your Devpost submission!*

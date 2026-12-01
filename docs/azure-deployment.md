# Azure Free-Tier Deployment & CI/CD Guide

This guide walks through deploying the **XYZ Events Management System** to Microsoft Azure using **100% Free-Tier** services and automating deployments with GitHub Actions.

---

## 1. Free-Tier Azure Architecture

| Component | Azure Service | Pricing Tier | Notes |
|:---|:---|:---|:---|
| **Backend (.NET 10 API)** | Azure App Service (Linux, .NET 10) | **F1 (Free)** | 60 CPU mins/day, 1 GB RAM, 1 GB storage |
| **Frontend (React + Vite)** | Azure Static Web Apps | **Free** | Global CDN, free SSL (`https://*.azurestaticapps.net`), 100 GB bandwidth/mo |
| **Database** | Azure SQL Database | **Free Offer** | 100,000 vCore-seconds/mo, 32 GB storage (available on Azure for Students / Pay-As-You-Go) |

> **Alternative**: If your Azure account does not have Azure SQL enabled, you can set `UseInMemoryDatabase=true` in Azure App Service Environment Variables for live demonstration.

---

## 2. Step-by-Step Azure Setup

### Step 1: Provision Azure SQL Database (Free Offer)
1. Sign in to [Azure Portal](https://portal.azure.com).
2. Click **Create a resource** → **SQL Database**.
3. Under **Want to try Azure SQL Database for free?**, click **Apply offer**.
4. Create a new SQL Server (using SQL authentication), note your **Admin login** and **Password**.
5. Under **Networking** → **Firewall rules**:
   - Check **"Allow Azure services and resources to access this server"** = **Yes**.
   - Add your local client IP if you want to inspect the database from your laptop.
6. Copy the **ADO.NET Connection String** after deployment.

### Step 2: Provision Backend — Azure App Service (F1 Free)
1. Click **Create a resource** → **Web App**.
2. Settings:
   - **Name**: e.g. `xyz-events-api-suyash` (must be globally unique)
   - **Runtime stack**: `.NET 10 (LTS)`
   - **Operating System**: `Linux`
   - **Pricing Plan**: **Free F1**
3. Once created, open **Settings → Environment variables**:
   - Under **Connection strings**, add:
     - Name: `DefaultConnection`
     - Value: `<Your Azure SQL ADO.NET connection string>`
     - Type: `SQLAzure`
   - Under **App settings**, add:
     - `JwtSettings__Secret`: `<A strong 32+ character random secret>`
     - `Swagger__Enabled`: `true` *(optional, lets evaluators test Swagger on Azure)*
     - `Cors__AllowedOrigins__0`: `https://<your-static-web-app-url>.azurestaticapps.net`
4. Open **Overview → Download publish profile** and save the XML content.

### Step 3: Provision Frontend — Azure Static Web Apps (Free)
1. Click **Create a resource** → **Static Web App**.
2. Settings:
   - **Plan type**: **Free**
   - **Deployment details**: Choose **Other** (since our custom GitHub workflow in `.github/workflows/deploy-azure.yml` deploys it).
3. Once created, open **Overview → Manage deployment token** and copy the token.
4. Copy your Static Web App **URL** (e.g., `https://happy-ocean-12345.azurestaticapps.net`) and add it to the backend's `Cors__AllowedOrigins__0` setting above!

---

## 3. Configure GitHub Repository Secrets & Variables

In your GitHub repo (`https://github.com/suyashmahajan1234-collab/capstone1`), go to **Settings → Secrets and variables → Actions**:

### Repository Secrets (`Secrets` tab)
| Secret Name | Value |
|:---|:---|
| `AZURE_WEBAPP_PUBLISH_PROFILE` | Paste the full XML content downloaded from Azure App Service |
| `AZURE_STATIC_WEB_APPS_API_TOKEN` | Paste the deployment token from Azure Static Web Apps |

### Repository Variables (`Variables` tab)
| Variable Name | Value |
|:---|:---|
| `AZURE_WEBAPP_NAME` | Your Azure Web App name (e.g., `xyz-events-api-suyash`) |
| `VITE_API_URL` | `https://<your-azure-webapp-name>.azurewebsites.net/api` |
| `AZURE_DEPLOY_ENABLED` | `true` *(enables automatic CD deployment on every push to `main`)* |

---

## 4. Triggering CI/CD

- **CI Pipeline (`.github/workflows/ci.yml`)**: Runs automatically on every `push` and `pull_request` to `main`, building the .NET 8 solution, executing all 23 xUnit tests, and building the React TypeScript production bundle.
- **CD Pipeline (`.github/workflows/deploy-azure.yml`)**: Go to **Actions → CD - Deploy to Azure (Free Tier) → Run workflow** (or push to `main` once `AZURE_DEPLOY_ENABLED` is `true`).

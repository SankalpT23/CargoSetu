# CargoSetu — Frontend UI Testing Guide

This guide covers end-to-end testing of the **CargoSetu** platform entirely through the React frontend, simulating a real-world multi-persona workflow.

## Prerequisites
Ensure both your backend and frontend are running simultaneously:
1. **Backend**: `mvn spring-boot:run` (in the project root)
2. **Frontend**: `npm run dev` (in `Frontend/air-path-monitor`)
3. Open your browser to `http://localhost:3000`.

---

## 🟢 Flow 1: Standard Non-DG Shipment (Happy Path)

This flow demonstrates the simplest route: creating a standard, non-hazardous product, having the AI classify it automatically, and clearing it for carriage.

### Step 1: Create the Shipment (Exporter)
1. Ensure your active persona in the top right is set to **Exporter**.
2. Click **New shipment** (top right of the dashboard).
3. **Exporter**: Select "Create new" and enter a company (e.g., `Reliance Industries`, IEC: `IEC1234567`).
4. **Consignee**: Select "Create new" and enter a consignee (e.g., `Dow Chemical Europe`, Country: `Germany`).
5. **Product Description**: `Cotton t-shirts, 100% cotton, bulk packaging`
6. **Declared Value**: `150000` (`INR`)
7. **Routing**: `BOM` to `FRA`
8. Click **Create Shipment**.

### Step 2: AI Classification & Compliance
1. You will be redirected to the Shipment Details page (status: **DRAFT**).
2. Under the *ITC-HS Classification* panel, click **Run AI classification**.
   > *Watch the AI assign a Chapter 61 HS Code for apparel.*
3. Once classified, the *Export Compliance* panel unlocks. Click **Run compliance checks**.
4. Since this is a harmless product, the sanctions and SCOMET checks will pass instantly.
5. The shipment status will automatically upgrade to **COMPLIANCE CLEARED**.

### Step 3: Cargo Acceptance (Airline / GHA)
1. Use the top-right navbar to switch your persona to **Airline / GHA**.
2. You will see a Kanban board of shipments. Locate your new shipment under the **Pending Acceptance** column and click it.
3. Click the **Document Check (DCC)** button.
4. Click the **Ready for Carriage (RFC)** button.
5. The shipment is now fully cleared and accepted!

### Step 4: Audit Verification (Customs)
1. Switch your persona to **Customs**.
2. You will see the events you just fired appearing in the **Live audit feed**.
3. Under **Ledger verification**, select your shipment from the dropdown and click **Verify**.
4. The system will pull the blockchain-style cryptographic hash chain. Expand the entries to see the raw JSON payload and verify the hashes match perfectly.

---

## 🔴 Flow 2: Dangerous Goods (DG) with Manual Review

This flow tests the platform's ability to detect hazardous materials, assess their IATA compliance risk using AI, and enforce a manual regulatory hold.

### Step 1: Create the Hazardous Shipment (Exporter)
1. Switch back to **Exporter**.
2. Click **New shipment**.
3. **Exporter & Consignee**: You can just select the ones you created in Flow 1 from the dropdown!
4. **Product Description**: `Lithium-ion batteries, UN3481, Class 9, packed with equipment`
5. **Declared Value**: `520000` (`INR`)
6. **Routing**: `DEL` to `MUC`
7. Click **Create Shipment**.

### Step 2: AI Detection & Regulatory Hold
1. Click **Run AI classification**.
   > *The AI will accurately classify the batteries (likely Chapter 85) and recognize them as hazardous.*
2. Click **Run compliance checks**.
3. **Notice the change!** Instead of clearing automatically, the compliance panel will flag a **Manual verification required** error because the system detected Dangerous Goods.

### Step 3: DG Declaration & Risk Assessment
1. A red banner will appear at the top: **Action required: Dangerous Goods verification**.
2. **Scroll down** to the **Dangerous goods** panel.
3. Toggle the **Is this shipment DG?** switch to ON.
4. Fill in the DG details:
   - **DG class**: Select `Class 9`
   - **UN number**: `UN3481`
   - **Packing group**: `II`
   - **Handling instructions**: `PI 967 Section II`
5. Click **Save declaration**.
6. Now, scroll back up to the red compliance banner and click **Review**. In the modal, select **Clear (Pass)** and enter a remark (e.g., "DG declared properly") to clear the export compliance hold. 
7. The shipment status will upgrade to **COMPLIANCE CLEARED**.
8. **ONLY NOW** will the **DG risk assessment** panel below unlock. Click **Run DG risk assessment**. The AI will evaluate your packaging instructions against IATA regulations and generate a risk score for the Airline to review!


### Step 4: Airline DG Acceptance
1. Switch to **Airline / GHA**.
2. Find your Lithium-ion battery shipment and click into it.
3. Notice that the Airline sees the DG Risk Assessment as well!
4. Fire the milestones: **DCC** → **Dangerous Goods Verified (DGV)** → **RFC**.

### Step 5: Ledger Tamper-Evidence
1. Switch to **Customs**.
2. Run a **Ledger verification** on the battery shipment.
3. Notice that the manual DG clearance you performed actually generated a dedicated `DG_TEST_REPORT` event in the hash chain! This guarantees that the DG clearance was cryptographically signed and cannot be retroactively modified by the exporter.

---

## ⚠️ Edge Cases to Try
- **Sanctions Block**: Create a shipment with a Consignee located in `North Korea` or `Iran`. When you run compliance checks, the rule engine will instantly hard-block the shipment (`COMPLIANCE_BLOCKED`).
- **Live Notifications**: Keep the Exporter console open in a second browser window while you fire Airline milestones (DCC/RFC) in the first window. You will see toast notifications pop up in real-time in the Exporter window!

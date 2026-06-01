# SocialSeller — Product Requirements (Stage 1)

## 1. PROBLEM STATEMENT
In Bangladesh’s booming $3B+ social commerce industry, home-based sellers (often operating via Facebook Pages, Facebook Groups, and WhatsApp) face systemic administrative chaos. While Facebook Live and chat conversations drive sales, the operational backend is entirely manual, fragmented, and prone to severe errors.

### The Real Daily Pain points of a Bangladeshi Home Seller:
*   **Scattered Order Intake:** Orders arrive randomly across Facebook comments, Messenger threads, and WhatsApp chats. A seller doing a 1-hour Facebook Live can receive hundreds of comments (e.g., "b1 booked", "dress A color blue"). Manually copying names, phone numbers, delivery addresses, and product variants into physical notebooks or spreadsheets is highly error-prone.
*   **Manual Stock Counting:** There is no centralized inventory ledger. A seller might sell out of a popular linen kurti on Facebook Live but continue accepting bookings in DMs, leading to awkward customer cancellations and damaged brand reputation.
*   **Payment Tracking Black Hole:** Most sellers require a mobile financial service (MFS) advance (e.g., a bKash or Nagad cash-out fee of 150 BDT) before shipping, with the rest collected via Cash on Delivery (COD). Sellers must manually scroll through SMS alerts on their personal phones to verify transactions, match transaction IDs (TrxID) with order names, and track who has paid.
*   **Courier and Shipping Confusion:** Coordinating with couriers (Pathao, Steadfast, RedX, SA Paribahan) requires logging into separate merchant panels. Delivery charges vary dynamically by location (typically 60-80 BDT inside Dhaka, 120-150 BDT outside Dhaka) and parcel weight. Incorrect manual calculations lead to direct margin loss.
*   **Bilingual Communication Bottleneck:** Customers chat in a highly colloquial, mixed format ("Banglish", e.g., *"Apu, eta ki cotton? Delivery charge koto inside Dhaka?"*). Sellers spend hours typing repetitive, polite replies in both Bangla and English or drafting engaging product posts for their feed.
*   **Reseller Disconnection:** Many home sellers use a network of micro-resellers who sell on commission. These resellers have no way to verify real-time stock levels, resulting in them selling out-of-stock items and needing manual confirmation for every single transaction.

### Quantifying the Daily Operational Pain:
*   **Time Lost:** A single seller spends **3 to 4 hours per day** purely on customer service, manual order logging, bKash verification, and courier bookings.
*   **Missed Revenue:** Up to **15% to 20% of order intents** are lost during high-traffic Facebook Live sessions due to slow response times or comments being buried.
*   **Financial Leakage:** Approx **5% to 8% of shipments** suffer from payment discrepancies (untracked bKash advances, double shipments, or unclaimed COD parcels returning with a penalty shipping charge).
*   **Return Rate (RTO):** High Return-to-Origin rates (often up to **10% to 15%**) because sellers forget to confirm the delivery address or follow up before shipping.

---

## 2. TARGET USERS & PERSONAS

```mermaid
graph TD
    A[Admin: Rifat - Platform Operator] -->|Manages Platform & APIs| B[Seller: Ayesha - Home-based Entrepreneur]
    B -->|Sells to| C[Customer: Nabila - Social Buyer]
    B -->|Supplies Catalog & Handles Fulfillment| D[Reseller: Tanvir - Commission Agent]
    D -->|Promotes & Books Orders for| C
```

### (a) The Seller (Home-based Entrepreneur)
*   **Name:** Ayesha Rahman (32, Dhaka)
*   **Background:** Runs "Ayesha's Closet", a home-based boutique selling boutique kurtis and ready-to-wear clothing on Facebook. She has 25k followers and goes Live 3 times a week.
*   **Goals:** Streamline order processing, scale her business without hiring expensive staff, avoid overselling, and ensure every bKash advance is tracked.
*   **Frustrations:** Wastes hours writing manual invoices in a notebook; loses track of customers who promised to pay via bKash but didn't; manually inputs 30+ Pathao bookings one-by-one every evening.
*   **Main Job-to-be-Done (JTBD):** *"When my FB Live ends, I want to quickly capture customer bookings, automatically verify their MFS payments, and book delivery in one click so I can spend time sourcing products."*

### (b) The Customer (Social Buyer)
*   **Name:** Nabila Islam (22, University Student, Chittagong)
*   **Background:** Tech-savvy, shopaholic, heavily buys clothes and cosmetics from Facebook Lives and Instagram pages.
*   **Goals:** A fast, polite, and clear buying experience; accurate delivery updates; easy cash-on-delivery or fast mobile payment confirmation.
*   **Frustrations:** Sellers taking 6+ hours to reply to DMs; double-checking if the seller received her bKash payment; receiving the wrong size because the seller wrote down the wrong note.
*   **Main Job-to-be-Done (JTBD):** *"When I comment to book a dress, I want an instant confirmation and an easy link to provide my delivery details and MFS advance receipt so I know my package is secured."*

### (c) The Reseller (Commission Agent)
*   **Name:** Tanvir Ahmed (20, College Student, Comilla)
*   **Background:** Earns pocket money by reselling Ayesha's kurtis to his local network and college friends through his own micro-page "Style Hub".
*   **Goals:** Access accurate stock availability, mark up prices easily, and submit customer orders directly to Ayesha for dropshipping.
*   **Frustrations:** Promising a customer a kurti only to find out Ayesha sold out of it hours ago; waiting for Ayesha to reply in the reseller WhatsApp group to check stock.
*   **Main Job-to-be-Done (JTBD):** *"When a customer orders from me, I want to see real-time stock levels of the main seller and book the item instantly on their behalf so I don't lose commission."*

### (d) The Admin (Platform Operator)
*   **Name:** Rifat Hasan (28, SaaS Developer, Dhaka)
*   **Background:** Technical founder/operator of SocialSeller, managing the application's hosting, third-party API keys (Claude API, SSLCommerz, Pathao API), and subscriptions.
*   **Goals:** Maintain high system uptime, ensure smooth SMS/MFS automated parsing, monitor usage limits, and safely onboard new sellers.
*   **Frustrations:** High API credit costs from Claude if prompts are inefficient; manual verification of seller subscriptions; debugging courier API connection dropouts.
*   **Main Job-to-be-Done (JTBD):** *"When the platform is running, I want a bird's-eye view of billing, active seller volumes, API usages, and service health so that I can proactively resolve system bottlenecks."*

---

## 3. PRODUCT VISION
**SocialSeller is the operating system for Bangladeshi social commerce.** It empowers small, home-based online entrepreneurs to escape administrative overhead and compete with large-scale retail brands. By unifying the chaos of comments, chat, MFS payment tracking, dynamic courier systems, and reseller management into a single, mobile-optimized command center supercharged with local-context AI, SocialSeller transforms micro-merchants into high-efficiency automated storefronts.

### What success looks like 30 days after adoption:
Within 30 days of deploying SocialSeller, a home entrepreneur like Ayesha experiences a complete operational transformation. Instead of spending midnight hours cross-checking bKash SMS messages and writing hand-written package labels, she enjoys a clean, stress-free morning routine. Her customer response time drops from hours to seconds using the AI billing helper, her order-to-shipment workflow takes 2 clicks instead of 6 separate tools, inventory discrepancies disappear completely, and her monthly order volume increases by 35% without adding any administrative headcount. 

---

## 4. CORE FEATURES (MVP SCOPE)

### 1. Unified Customer Messaging Inbox
*   A centralized chat interface designed specifically for mobile browsers. It simulates direct customer messaging, aggregating conversations and allowing the seller to converse and take orders simultaneously.
*   *User Story 1:* As a **Seller**, I want a unified mobile-friendly inbox of active chats, so that I can reply to customers quickly without switching between personal messaging apps.
*   *User Story 2:* As a **Seller**, I want to click on a customer chat and see their previous purchase history and lifetime value, so that I can offer customized discounts to loyal buyers.

### 2. Order Management & Live Capture
*   A quick order-creation sidebar available directly within the conversation screen, allowing sellers to select items from inventory, record customer phone/address, and generate a bill.
*   *User Story 1:* As a **Seller**, I want to quickly capture customer shipping details (Name, Phone, Address, Dhaka vs. Outside Dhaka) directly beside the chat window, so that I don't have to navigate away from the conversation.
*   *User Story 2:* As a **Customer**, I want to receive an automated checkout link in my chat containing my invoice, so that I can securely check my details and make payments.

### 3. Inventory Management
*   A real-time product catalog supporting SKU creation, image uploads, variants (Size, Color), pricing structures (cost price, retail price, reseller price), and stock levels.
*   *User Story 1:* As a **Seller**, I want my stock level to decrease automatically the moment a customer pays their booking advance, so that I never oversell hot-selling products.
*   *User Story 2:* As a **Reseller**, I want to see a real-time list of available products and variations, so that I do not offer out-of-stock items to my customers.

### 4. Payment Tracking (MFS & COD)
*   A payment log module tracking advance bKash/Nagad cash-in, remaining Cash on Delivery balance, and full online payments. It includes a text-parsing input where sellers paste MFS transaction SMS messages to auto-match and confirm payments.
*   *User Story 1:* As a **Seller**, I want to paste a bKash/Nagad transaction SMS into the app to automatically extract the TrxID and amount, linking it to the corresponding order instantly.
*   *User Story 2:* As a **Seller**, I want to see a clear list of orders marked "Advance Pending" so that I can follow up with customers before their reservation expires.

### 5. Dynamic Shipping & Courier Coordination
*   Integration-ready courier module supporting dynamic delivery charge rules (Inside Dhaka vs. Outside Dhaka) and automated status synchronization (e.g., booked, shipped, delivered, returned).
*   *User Story 1:* As a **Seller**, I want to toggle a button to choose between Pathao and Steadfast courier services for a verified order, automatically pre-filling the customer's delivery information.
*   *User Story 2:* As a **Seller**, I want to track courier statuses in real-time, receiving instant alerts for returned (RTO) orders so I can immediately contact the buyer.

### 6. AI Bilingual Product-Post Generator
*   A content generator powered by Anthropic Claude. Sellers enter basic keywords (e.g., *"Cotton Kurti, Summer collection, Soft, Red, Blue, Price 1200 TK"*) and select a tone to get an optimized bilingual (Bangla-English) social media post with relevant hashtags and call-to-actions.
*   *User Story 1:* As a **Seller**, I want to input brief bullet points about a new arrival and generate an attractive Banglish/Bilingual Facebook post, so that I can publish updates without spending hours drafting copy.

### 7. AI Customer-Reply Assistant
*   An inline chat AI helper that analyzes the context of customer inquiries (e.g., *"Eta ki Chittagong e delivery hobey? Cost koto?"*) and drafts polite, culturally context-aware replies in professional Bangla/English.
*   *User Story 1:* As a **Seller**, I want to click a button to generate an AI response to a user's price or sizing query, so that I can reply in 3 seconds while keeping a friendly, brand-consistent tone.

### 8. Reseller Management
*   A portal where main sellers can onboard commission-based resellers. Resellers can view the seller's catalog, create orders at their designated reseller pricing, and track commissions due.
*   *User Story 1:* As a **Reseller**, I want to place an order directly inside the platform with my customer's delivery details and my custom markup, so that the main seller can ship it directly.
*   *User Story 2:* As a **Seller**, I want to see a dashboard of total sales and due commission payouts for each reseller, so that I can pay them out accurately at the end of the month.

---

## 5. OUT OF SCOPE (v1)
To ensure high-quality delivery and maintain a strict timeline, the following features are explicitly out of scope for the MVP (v1) and will be deferred to future phases:
1.  **Direct Facebook & WhatsApp Official API Auto-Sync [Future Phase]:** While the MVP provides a unified inbox and simulator, official Facebook Graph API/WhatsApp Business API integrations (requiring complex META business approvals) will be deferred. V1 will focus on copy-paste and web-based templates to maximize speed-to-market.
2.  **Automated SMS Gateway Integration [Future Phase]:** Automatically triggering transactional SMS to customers via local gateways (e.g., Greenweb, BulkSMSBD) is deferred. The MVP will rely on automated in-app chat copy-paste templates.
3.  **Dynamic SSLCommerz Payment Gateway Automated Merchant Onboarding [Future Phase]:** While SSLCommerz payment links can be manually added, full automated merchant onboarding and payout routing are out of scope. V1 focuses heavily on manual bKash/Nagad verification and COD.
4.  **Multi-Currency Support [Future Phase]:** SocialSeller will strictly support Bangladeshi Taka (BDT).
5.  **AI Voice-to-Text Order Booking [Future Phase]:** Voice note orders (common on WhatsApp) will not be auto-transcribed or processed by the AI in v1.
6.  **Advanced Business Financial Analytics [Future Phase]:** Standard sales tracking, tax/VAT calculations, and complex multi-warehousing accounting metrics are excluded. V1 will provide basic profit/loss indicators.

---

## 6. USER ROLES & PERMISSIONS

| Feature / Module | Seller (Owner) | Customer (Buyer) | Reseller (Partner) | Admin (Platform Operator) |
| :--- | :--- | :--- | :--- | :--- |
| **Unified Inbox & Chats** | Read & Write (All) | Read & Write (Self Only) | None | Read-Only (System Diagnostics) |
| **Order Management** | Create, Read, Update, Delete | Read Only (Own Invoice) | Create, Read (Self-Booked) | Read Only |
| **Inventory & Catalog** | Full Control (CRUD, Prices) | Read Only (Public Catalog) | Read Only (Reseller Rates) | Read Only |
| **Payment Verification** | Confirm, Void, Update | Submit Transaction IDs | Read Only (Commission State) | Read Only |
| **Courier & Shipping** | Full Control (Book, Track) | Read Only (Tracking Link) | Read Only (Tracking Status) | Read Only |
| **AI Post & Reply Helpers**| Uncapped Usage | None | Limited Generation | System limits configuration |
| **Reseller Portal** | Approve Resellers, Pay Commissions | None | Manage Own Customers | System-wide statistics |
| **Billing & Platform Config**| Manage Subscriptions | None | None | Full Admin access |

---

## 7. SUCCESS METRICS (KPIs)
The success of the SocialSeller platform will be tracked through the following measurable operational metrics:
1.  **Order Processing Velocity:** Reduce the average time from customer interest to verified booked order (including courier booking) from **18 minutes to less than 3 minutes**.
2.  **Inbox Response Time:** Lower the average customer wait time for standard queries (pricing, availability) to **under 15 seconds** using AI reply recommendations.
3.  **Return-to-Origin (RTO) Reduction:** Drop average RTO rate by **40%** through automated advance payment tracking and address-verification steps.
4.  **Reseller Engagement:** Number of active resellers placing at least 5 orders per week per seller.
5.  **AI Post-Generation Engagement:** Average count of social posts generated per seller (**target: 5+ posts per week**).
6.  **Revenue Capture:** Increase order capture rate during Facebook Live sessions by **15%** by eliminating missed comments and DMs.

---

## 8. FEATURE PRIORITIZATION

Below is the implementation matrix for the Next.js and Supabase build. Stage 2 and onward will follow this strict priority breakdown:

| Priority | Feature Area | Detailed MVP Component | Status in v1 |
| :---: | :--- | :--- | :--- |
| **1** | **Inventory Management** | Product catalog, Size/Color variants, stock control | **Must-Have** |
| **2** | **Unified Messaging Inbox** | Chat screen simulator with quick message history | **Must-Have** |
| **3** | **Order Management** | Quick invoice creation sidebar, customer info capture | **Must-Have** |
| **4** | **Payment Verification** | Paste SMS input parser, manual payment approvals | **Must-Have** |
| **5** | **AI Customer-Reply** | Claude API-powered bilingual response generator in chats | **Must-Have** |
| **6** | **AI Post Generator** | Claude API-powered bilingual FB caption generator | **Should-Have** |
| **7** | **Courier Coordination** | Dynamic Inside/Outside Dhaka rules, Pathao mockup | **Should-Have** |
| **8** | **Reseller Portal** | Reseller catalog access, commission-booked pipeline | **Should-Have** |
| **9** | **Basic Dashboard & Stats** | Daily sales, pending bKash approvals, stock alerts | **Nice-to-Have** |

---

Stage 1 complete. Ready for Stage 2: System Architecture & Database Design.

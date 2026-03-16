#  Architecture Professionnelle — Plateforme SaaS WhatsApp IA

> **Projet :** Automatisation des commandes via WhatsApp avec intelligence artificielle  
> **Version :** 1.0.0  
> **Stack :** Node.js · Supabase · Prisma · Google Gemini · Redis · Docker

---

##  Table des matières

1. [Vue d'ensemble](#1-vue-densemble)
2. [Architecture globale](#2-architecture-globale)
3. [Architecture des couches](#3-architecture-des-couches)
4. [Pipeline de traitement des messages](#4-pipeline-de-traitement-des-messages)
5. [Architecture RAG](#5-architecture-rag)
6. [Structure du projet Backend](#6-structure-du-projet-backend)
7. [Schéma de base de données](#7-schéma-de-base-de-données)
8. [Architecture des services](#8-architecture-des-services)
9. [Flux de données détaillé](#9-flux-de-données-détaillé)
10. [Sécurité & Authentification](#10-sécurité--authentification)
11. [Infrastructure & Déploiement](#11-infrastructure--déploiement)
12. [Scalabilité](#12-scalabilité)
13. [Roadmap technique](#13-roadmap-technique)

---

## 1. Vue d'ensemble

### Objectif de la plateforme

La plateforme permet à des **entreprises clientes** (restaurants, boutiques, salons…) de connecter leur numéro WhatsApp Business et d'automatiser entièrement leur relation client grâce à un chatbot alimenté par **Google Gemini** et une architecture **RAG**.

### Acteurs du système

```
┌─────────────────────────────────────────────────────────────┐
│                        ACTEURS                              │
├──────────────────────┬──────────────────────────────────────┤
│     Client Final     │  Envoie des messages WhatsApp        │
│     Entreprise       │  Configure le chatbot & les produits │
│      Admin SaaS      │  Gère la plateforme globale          │
└──────────────────────┴──────────────────────────────────────┘


## 2. Architecture globale

```
╔══════════════════════════════════════════════════════════════════════════╗
║                          PLATEFORME SaaS WHATSAPP IA                     ║
╠══════════════════════════════════════════════════════════════════════════╣
║                                                                          ║
║       CLIENTS WHATSAPP            ENTREPRISES (Dashboard Web)            ║
║         │                                │                               ║
║         │ Messages                       │ HTTPS / REST                  ║
║         ▼                                ▼                               ║
║  ┌─────────────────┐          ┌─────────────────────┐                    ║
║  │  WhatsApp       │          │  Frontend Dashboard │                    ║
║  │  Business API   │          │  (React / Next.js)  │                    ║
║  └────────┬────────┘          └──────────┬──────────┘                    ║
║           │ Webhook                      │ API Calls                     ║
║           ▼                              ▼                               ║
║  ╔════════════════════════════════════════════════╗                      ║
║  ║              API GATEWAY / LOAD BALANCER       ║                      ║
║  ╚════════════════════════════════════════════════╝                      ║
║                          │                                               ║
║           ┌──────────────┼──────────────────┐                            ║
║           ▼              ▼                  ▼                            ║
║  ┌──────────────┐ ┌────────────┐ ┌──────────────────┐                    ║
║  │  Chatbot     │ │  Order     │ │  Company &       │                    ║
║  │  Service     │ │  Service   │ │  Auth Service    │                    ║
║  └──────┬───────┘ └─────┬──────┘ └──────────────────┘                    ║
║         │               │                                                ║
║         └──────┬────────┘                                                ║
║                ▼                                                         ║
║  ╔══════════════════════════════════╗                                    ║
║  ║          RAG ENGINE              ║                                    ║
║  ║  Vector Search + Knowledge Base  ║                                    ║
║  ╚══════════════╤═══════════════════╝                                    ║
║                 │                                                        ║
║      ┌──────────┼──────────────────┐                                     ║
║      ▼          ▼                  ▼                                     ║
║  ┌────────┐ ┌────────┐      ┌───────────┐                                ║
║  │Supabase│ │ Redis  │      │  Gemini   │                                ║
║  │  (DB + │ │(Cache) │      │   AI API  │                                ║
║  │Vectors)│ └────────┘      └───────────┘                                ║
║  └────────┘                                                              ║
╚══════════════════════════════════════════════════════════════════════════╝
```

---

## 3. Architecture des couches

```
┌─────────────────────────────────────────────────────────────────────┐
│                        COUCHE PRÉSENTATION                          │
│                                                                     │
│   ┌───────────────────────┐      ┌──────────────────────────────┐   │
│   │   WhatsApp Interface  │      │   Dashboard Web Entreprise   │   │
│   │  (Client Final)       │      │   (React / Next.js)          │   │
│   └───────────────────────┘      └──────────────────────────────┘   │
└───────────────────────────────┬─────────────────────────────────────┘
                                │
┌───────────────────────────────▼─────────────────────────────────────┐
│                         COUCHE API                                  │
│                                                                     │
│   ┌────────────────────────────────────────────────────────────┐    │
│   │              API Gateway (Express.js / Fastify)            │    │
│   │         Auth Middleware · Rate Limiter · Logger            │    │
│   └────────────────────────────────────────────────────────────┘    │
└───────────────────────────────┬─────────────────────────────────────┘
                                │
┌───────────────────────────────▼─────────────────────────────────────┐
│                       COUCHE MÉTIER (Services)                      │
│                                                                     │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐    │
│  │  Chatbot    │ │   Orders    │ │  Companies  │ │  Products   │    │
│  │  Service    │ │   Service   │ │   Service   │ │   Service   │    │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘    │
│                                                                     │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐                    │
│  │ Conversation│ │  Customer   │ │  WhatsApp   │                    │
│  │   Service   │ │   Service   │ │   Service   │                    │
│  └─────────────┘ └─────────────┘ └─────────────┘                    │
└───────────────────────────────┬─────────────────────────────────────┘
                                │
┌───────────────────────────────▼─────────────────────────────────────┐
│                         COUCHE IA / RAG                             │
│                                                                     │
│  ┌────────────────────┐         ┌────────────────────────────────┐  │
│  │    RAG Engine      │         │       AI Service               │  │
│  │  - Embedding       │◄───────►│  - Google Gemini API           │  │
│  │  - Vector Search   │         │  - Prompt Engineering          │  │
│  │  - Context Builder │         │  - Response Parser             │  │
│  └────────────────────┘         └────────────────────────────────┘  │
└───────────────────────────────┬─────────────────────────────────────┘
                                │
┌───────────────────────────────▼─────────────────────────────────────┐
│                       COUCHE DONNÉES                                │
│                                                                     │
│  ┌──────────────────┐  ┌──────────────┐  ┌───────────────────────┐  │
│  │    Supabase      │  │    Redis     │  │   Supabase pgvector   │  │
│  │  (PostgreSQL)    │  │   (Cache)    │  │   (Embeddings)        │  │
│  │  Prisma ORM      │  │  Sessions    │  │   Knowledge Base      │  │
│  └──────────────────┘  └──────────────┘  └───────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 4. Pipeline de traitement des messages

```
┌─────────────────────────────────────────────────────────────────────┐
│                   PIPELINE COMPLET D'UN MESSAGE                     │
└─────────────────────────────────────────────────────────────────────┘

   Client WhatsApp
         │
         │  "je veux 2 pizzas"
         ▼
  ┌──────────────────┐
  │ WhatsApp Business│
  │      API         │
  └────────┬─────────┘
           │  POST /webhook
           ▼
  ┌──────────────────┐     Signature invalide
  │ Webhook Handler  │────────────────────────────► Reject (403)
  │ (Vérification    │
  │  signature HMAC) │
  └────────┬─────────┘
           │  Signature valide
           ▼
  ┌──────────────────┐
  │  Identification  │     Entreprise inconnue
  │  de l'entreprise │────────────────────────────► Log & Ignore
  │  (phoneNumberId) │
  └────────┬─────────┘
           │   Entreprise trouvée
           ▼
  ┌──────────────────┐
  │  Récupération /  │
  │  Création de la  │◄──── Redis Cache (session)
  │  conversation    │
  └────────┬─────────┘
           │
           ▼
  ┌──────────────────┐
  │  Détection du    │
  │  type de message │──── commande / question / salutation / autre
  └────────┬─────────┘
           │
           ▼
  ┌──────────────────────────────────────────────┐
  │               RAG ENGINE                     │
  │                                              │
  │  1. Génération embedding du message          │
  │  2. Vector Search dans knowledge_base        │
  │  3. Récupération produits pertinents         │
  │  4. Construction du contexte enrichi         │
  └────────────────────┬─────────────────────────┘
                       │
                       ▼
  ┌──────────────────────────────────────────────┐
  │            GOOGLE GEMINI API                 │
  │                                              │
  │  System Prompt :                             │
  │    - Rôle du bot (entreprise X)              │
  │    - Produits disponibles (contexte RAG)     │
  │    - Historique conversation                 │
  │    - Instructions de réponse                 │
  │                                              │
  │  User Message : message du client            │
  └────────────────────┬─────────────────────────┘
                       │
                       ▼
  ┌──────────────────────────────────────────────┐
  │           RESPONSE PARSER                    │
  │                                              │
  │  Détection : commande détectée ?             │
  │    OUI ──► Order Service                     │
  │             - Création commande              │
  │             - Calcul total                   │
  │             - Enregistrement DB              │
  │    NON ──► Réponse simple                    │
  └────────────────────┬─────────────────────────┘
                       │
                       ▼
  ┌──────────────────────────────────────────────┐
  │         ENREGISTREMENT MESSAGE               │
  │  - Sauvegarder message client en DB          │
  │  - Sauvegarder réponse bot en DB             │
  │  - Mise à jour session Redis                 │
  └────────────────────┬─────────────────────────┘
                       │
                       ▼
  ┌──────────────────────────────────────────────┐
  │       WHATSAPP SEND API                      │
  │  Envoi de la réponse au client               │
  └──────────────────────────────────────────────┘
           │
           ▼
  Client reçoit la réponse
  "Commande confirmée 2x Pizza Margherita — 12 000 CFA"
```

---

## 5. Architecture RAG

```
┌─────────────────────────────────────────────────────────────────────┐
│                     SYSTÈME RAG COMPLET                             │
│              (Retrieval Augmented Generation)                       │
└─────────────────────────────────────────────────────────────────────┘

  PHASE 1 — INDEXATION (lors de la configuration entreprise)
  ─────────────────────────────────────────────────────────
  
  Données entreprise
  (produits, FAQ, horaires, livraison)
         │
         ▼
  ┌──────────────────┐
  │  Text Chunking   │  Découpage en segments
  │  & Processing    │  optimaux (512 tokens)
  └────────┬─────────┘
           │
           ▼
  ┌──────────────────┐
  │  Embedding Model │  text-embedding-004
  │  (Google)        │  → vecteurs 768 dimensions
  └────────┬─────────┘
           │
           ▼
  ┌──────────────────┐
  │  Supabase        │  pgvector extension
  │  Vector Store    │  Indexation HNSW
  └──────────────────┘


  PHASE 2 — REQUÊTE (lors d'un message client)
  ──────────────────────────────────────────────

  Message client
  "Je cherche quelque chose de végétarien"
         │
         ▼
  ┌──────────────────┐
  │  Embedding du    │  Vectorisation de
  │  message         │  la requête
  └────────┬─────────┘
           │
           ▼
  ┌──────────────────────────────────────────┐
  │         VECTOR SIMILARITY SEARCH         │
  │                                          │
  │  SELECT * FROM knowledge_base            │
  │  WHERE company_id = $1                   │
  │  ORDER BY embedding <=> $query_vector    │
  │  LIMIT 5                                 │
  └────────────────────┬─────────────────────┘
                       │
           ┌───────────▼────────────┐
           │   Résultats pertinents │
           │   - Pizza Végétarienne │
           │   - Salade César       │
           │   - Menu du jour       │
           └───────────┬────────────┘
                       │
                       ▼
  ┌──────────────────────────────────────────┐
  │         CONTEXT BUILDER                  │
  │                                          │
  │  System Prompt =                         │
  │    "Tu es l'assistant de [Entreprise X]" │
  │    + Produits trouvés (RAG context)      │
  │    + Historique des 10 derniers messages │
  │    + Instructions commande               │
  └────────────────────┬─────────────────────┘
                       │
                       ▼
              Google Gemini API
```

---

## 6. Structure du projet Backend

```
saas-whatsapp-ia/
│
├── src/
│   │
│   ├── config/
│   │   ├── database.ts          # Prisma client
│   │   ├── redis.ts             # Redis client
│   │   ├── gemini.ts            # Google Gemini config
│   │   └── env.ts               # Variables d'environnement
│   │
│   ├── modules/
│   │   │
│   │   ├── whatsapp/            # Intégration WhatsApp Business API
│   │   │   ├── whatsapp.controller.ts
│   │   │   ├── whatsapp.service.ts
│   │   │   ├── whatsapp.webhook.ts
│   │   │   └── whatsapp.types.ts
│   │   │
│   │   ├── chatbot/             # Logique principale du chatbot
│   │   │   ├── chatbot.controller.ts
│   │   │   ├── chatbot.service.ts
│   │   │   ├── chatbot.processor.ts
│   │   │   └── chatbot.types.ts
│   │   │
│   │   ├── rag/                 # RAG Engine
│   │   │   ├── rag.service.ts
│   │   │   ├── embedding.service.ts
│   │   │   ├── vector.service.ts
│   │   │   └── context.builder.ts
│   │   │
│   │   ├── ai/                  # Intégration Google Gemini
│   │   │   ├── ai.service.ts
│   │   │   ├── prompt.builder.ts
│   │   │   ├── response.parser.ts
│   │   │   └── ai.types.ts
│   │   │
│   │   ├── companies/           # Gestion des entreprises
│   │   │   ├── companies.controller.ts
│   │   │   ├── companies.service.ts
│   │   │   ├── companies.dto.ts
│   │   │   └── companies.repository.ts
│   │   │
│   │   ├── products/            # Gestion des produits
│   │   │   ├── products.controller.ts
│   │   │   ├── products.service.ts
│   │   │   ├── products.dto.ts
│   │   │   └── products.repository.ts
│   │   │
│   │   ├── orders/              # Gestion des commandes
│   │   │   ├── orders.controller.ts
│   │   │   ├── orders.service.ts
│   │   │   ├── orders.dto.ts
│   │   │   └── orders.repository.ts
│   │   │
│   │   ├── customers/           # Gestion des clients
│   │   │   ├── customers.service.ts
│   │   │   └── customers.repository.ts
│   │   │
│   │   ├── conversations/       # Historique des conversations
│   │   │   ├── conversations.service.ts
│   │   │   └── conversations.repository.ts
│   │   │
│   │   └── auth/                # Authentification entreprises
│   │       ├── auth.controller.ts
│   │       ├── auth.service.ts
│   │       └── auth.guard.ts
│   │
│   ├── shared/
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts
│   │   │   ├── rate-limiter.middleware.ts
│   │   │   └── logger.middleware.ts
│   │   ├── utils/
│   │   │   ├── crypto.util.ts
│   │   │   └── format.util.ts
│   │   └── types/
│   │       └── global.types.ts
│   │
│   └── app.ts                   # Point d'entrée
│
├── prisma/
│   ├── schema.prisma            # Schéma base de données
│   └── migrations/
│
├── docker/
│   ├── Dockerfile
│   └── docker-compose.yml
│
├── .env.example
├── package.json
└── README.md
```

---

## 7. Schéma de base de données

```
┌─────────────────────────────────────────────────────────────────────┐
│                      MODÈLE DE DONNÉES                              │
└─────────────────────────────────────────────────────────────────────┘

  ┌─────────────────┐         ┌─────────────────┐
  │    companies    │         │      users      │
  ├─────────────────┤         ├─────────────────┤
  │ id (PK)         │◄────────│ company_id (FK) │
  │ name            │         │ id (PK)         │
  │ whatsapp_number │         │ email           │
  │ phone_number_id │         │ password_hash   │
  │ wa_access_token │         │ role            │
  │ business_type   │         │ created_at      │
  │ settings (JSON) │         └─────────────────┘
  │ is_active       │
  │ created_at      │
  └────────┬────────┘
           │
     ┌─────┼──────────────────────────┐
     │     │                          │
     ▼     ▼                          ▼
  ┌──────────────┐    ┌───────────┐  ┌──────────────────┐
  │   products   │    │ customers │  │  knowledge_base  │
  ├──────────────┤    ├───────────┤  ├──────────────────┤
  │ id (PK)      │    │ id (PK)   │  │ id (PK)          │
  │ company_id   │    │ company_id│  │ company_id       │
  │ name         │    │ phone     │  │ content (TEXT)   │
  │ description  │    │ name      │  │ type             │
  │ price        │    │ metadata  │  │ embedding        │
  │ category     │    │ created_at│  │ (vector 1536)    │
  │ is_available │    └─────┬─────┘  │ created_at       │
  │ image_url    │          │        └──────────────────┘
  │ created_at   │          │
  └──────┬───────┘          │
         │          ┌───────▼──────────┐
         │          │  conversations   │
         │          ├──────────────────┤
         │          │ id (PK)          │
         │          │ company_id       │
         │          │ customer_id      │
         │          │ status           │
         │          │ started_at       │
         │          └───────┬──────────┘
         │                  │
         │          ┌───────▼──────────┐
         │          │    messages      │
         │          ├──────────────────┤
         │          │ id (PK)          │
         │          │ conversation_id  │
         │          │ role (user/bot)  │
         │          │ content          │
         │          │ wa_message_id    │
         │          │ sent_at          │
         │          └──────────────────┘
         │
  ┌──────▼──────────┐
  │     orders      │
  ├─────────────────┤
  │ id (PK)         │
  │ company_id      │         ┌──────────────┐
  │ customer_id     │         │  order_items │
  │ conversation_id │◄────────├──────────────┤
  │ total_amount    │         │ id (PK)      │
  │ status          │         │ order_id     │
  │ notes           │         │ product_id   │
  │ created_at      │         │ quantity     │
  └─────────────────┘         │ unit_price   │
                              └──────────────┘
```

### Prisma Schema (extrait clé)

```prisma
model Company {
  id              String    @id @default(cuid())
  name            String
  whatsappNumber  String    @unique
  phoneNumberId   String    @unique
  waAccessToken   String
  businessType    String
  settings        Json      @default("{}")
  isActive        Boolean   @default(true)
  createdAt       DateTime  @default(now())

  products        Product[]
  customers       Customer[]
  orders          Order[]
  conversations   Conversation[]
  knowledgeBase   KnowledgeBase[]
}

model Product {
  id          String   @id @default(cuid())
  companyId   String
  name        String
  description String?
  price       Decimal
  category    String?
  isAvailable Boolean  @default(true)
  createdAt   DateTime @default(now())
--
  company     Company    @relation(fields: [companyId], references: [id])
  orderItems  OrderItem[]
}

model Order {
  id             String      @id @default(cuid())
  companyId      String
  customerId     String
  totalAmount    Decimal
  status         OrderStatus @default(PENDING)
  createdAt      DateTime    @default(now())

  company     Company     @relation(fields: [companyId], references: [id])
  customer    Customer    @relation(fields: [customerId], references: [id])
  items       OrderItem[]
}

enum OrderStatus {
  PENDING
  CONFIRMED
  PREPARING
  DELIVERED
  CANCELLED
}
```

---

## 8. Architecture des services

### WhatsApp Service

```
WhatsAppService
├── verifyWebhook(token, challenge)     → Vérification initiale Meta
├── processWebhook(payload)            → Routage des événements entrants
├── sendTextMessage(to, body)          → Envoi message simple
├── sendInteractiveList(to, sections)  → Envoi menu interactif
└── sendTemplate(to, template, params) → Envoi message template
```

### Chatbot Service

```
ChatbotService
├── handleIncomingMessage(message, company)
│     ├── getOrCreateConversation()
│     ├── detectIntent()
│     ├── ragService.search()
│     ├── aiService.generateResponse()
│     ├── orderService.detectAndSave()
│     └── whatsappService.send()
│
└── buildSystemPrompt(company, ragContext)
```

### RAG Service

```
RagService
├── indexCompanyData(companyId)
│     ├── fetchProducts()
│     ├── fetchKnowledgeBase()
│     ├── chunkText()
│     ├── generateEmbeddings()
│     └── storeVectors()
│
└── search(query, companyId, limit)
      ├── generateQueryEmbedding()
      ├── vectorSimilaritySearch()
      └── formatContext()
```

### AI Service

```
AiService
└── generateResponse(messages, systemPrompt)
      ├── buildGeminiRequest()
      ├── callGeminiAPI()
      ├── parseResponse()
      └── detectOrderInResponse()
```

---

## 9. Flux de données détaillé

### Cas 1 — Prise de commande

```
Client: "je veux 2 pizzas margherita"
        │
        ├─► RAG: récupère "Pizza Margherita — 6000 CFA"
        │
        ├─► Gemini: génère réponse + détecte commande
        │
        ├─► OrderService.create({
        │       items: [{ productId, qty: 2, price: 6000 }],
        │       total: 12000
        │   })
        │
        └─► WhatsApp: "Commande enregistrée !
                       2x Pizza Margherita
                       Total : 12 000 CFA"
```

### Cas 2 — Question FAQ

```
Client: "vous livrez jusqu'à quelle heure ?"
        │
        ├─► RAG: récupère "Livraison jusqu'à 22h00"
        │
        ├─► Gemini: génère réponse naturelle
        │
        └─► WhatsApp: "Nous livrons jusqu'à 22h tous
                       les jours, sauf le dimanche"
```

---

## 10. Sécurité & Authentification

```
┌─────────────────────────────────────────────────────────────────────┐
│                      COUCHE SÉCURITÉ                                │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│     Authentification Entreprises                                    │
│     └── JWT (access token 15min + refresh token 7j)                 │
│                                                                     │
│     Webhook WhatsApp                                                │
│     └── Vérification signature HMAC-SHA256 (X-Hub-Signature-256)    │
│                                                                     │
│     Protection API                                                  │
│     ├── Rate limiting par IP (100 req/min)                          │
│     ├── Rate limiting par entreprise (500 req/min)                  │
│     └── Helmet.js (headers sécurité HTTP)                           │
│                                                                     │
│     Données sensibles                                               │
│     ├── Tokens WhatsApp chiffrés en base (AES-256)                  │
│     ├── Mots de passe hashés (bcrypt, cost=12)                      │
│     └── Variables sensibles en variables d'environnement            │
│                                                                     │
│     Isolation multi-tenant                                          │
│     └── company_id filtré sur TOUTES les requêtes DB                │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 11. Infrastructure & Déploiement

### Docker Compose

```yaml
version: '3.8'

services:
  api:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL
      - REDIS_URL
      - GEMINI_API_KEY
    depends_on:
      - redis

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf

volumes:
  redis_data:
```

### Variables d'environnement

```env
# Application
NODE_ENV=production
PORT=3000
JWT_SECRET=

# Supabase
DATABASE_URL=postgresql://...
SUPABASE_URL=
SUPABASE_SERVICE_KEY=

# Redis
REDIS_URL=redis://redis:6379

# Google AI
GEMINI_API_KEY=

# WhatsApp Business API
WA_VERIFY_TOKEN=
WA_APP_SECRET=

# Encryption
ENCRYPTION_KEY=
```

---

## 12. Scalabilité

```
┌─────────────────────────────────────────────────────────────────────┐
│                    STRATÉGIE DE SCALABILITÉ                         │
└─────────────────────────────────────────────────────────────────────┘

  HORIZONTAL SCALING
  ──────────────────
  
  Load Balancer (Nginx)
        │
   ┌────┼────┐
   ▼    ▼    ▼
  API  API  API      ← N instances Node.js stateless
   │    │    │
   └────┼────┘
        │
   Redis (Sessions & Cache partagés)
        │
   Supabase (Connection Pooling — PgBouncer)


  CACHE STRATEGY
  ──────────────

  Redis TTL par type de donnée :
  ┌──────────────────────────────┬──────────┐
  │  Données                     │  TTL     │
  ├──────────────────────────────┼──────────┤
  │  Session conversation        │  30 min  │
  │  Produits entreprise         │  10 min  │
  │  Config entreprise           │  60 min  │
  │  Embeddings fréquents        │  24h     │
  └──────────────────────────────┴──────────┘


  CAPACITÉ CIBLE
  ──────────────
  ┌──────────────────────┬────────────────┐
  │  Métrique            │  Cible         │
  ├──────────────────────┼────────────────┤
  │  Entreprises         │  1 000+        │
  │  Conversations activ.│  10 000+       │
  │  Messages / jour     │  1 000 000+    │
  │  Latence réponse     │  < 2 secondes  │
  │  Disponibilité       │  99.9% uptime  │
  └──────────────────────┴────────────────┘
```

---

## 13. Roadmap technique

```
┌─────────────────────────────────────────────────────────────────────┐
│  PHASE 1 — MVP                              Semaines 1-6            │
├─────────────────────────────────────────────────────────────────────┤
│     Webhook WhatsApp + vérification signature                       │
│     Gestion multi-entreprises (auth JWT)                            │
│     CRUD produits                                                   │
│     Chatbot simple (Gemini sans RAG)                                │
│     Détection et enregistrement commandes                           │
│     Dashboard web basique                                           │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│  PHASE 2 — IA Avancée                       Semaines 7-12           │
├─────────────────────────────────────────────────────────────────────┤
│     Implémentation RAG complète (pgvector)                          │
│     Knowledge base configurable par entreprise                      │
│     Amélioration NLP (intentions, entités)                          │
│     Messages interactifs WhatsApp (listes, boutons)                 │
│     Historique et analytics conversations                           │
│     Notifications temps réel (WebSocket)                            │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│  PHASE 3 — Plateforme SaaS complète         Semaines 13-20          │
├─────────────────────────────────────────────────────────────────────┤
│     Intégration paiements (Orange Money, Wave)                      │
│     Analytics avancés & reporting                                   │
│     Marketing automatisé (campagnes WhatsApp)                       │
│     CRM intégré                                                     │
│     Facturation SaaS (plans, quotas, abonnements)                   │
│     API publique pour intégrations tierces                          │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Résumé des technologies

| Composant          | Technologie              | Rôle                                  |
|--------------------|--------------------------|---------------------------------------|
| Backend API        | Node.js + Fastify        | Serveur principal, routing            |
| ORM                | Prisma                   | Accès base de données typé            |
| Base de données    | Supabase (PostgreSQL)    | Stockage relationnel                  |
| Vecteurs           | Supabase pgvector        | Stockage & recherche d'embeddings     |
| Cache              | Redis                    | Sessions, cache produits/config       |
| IA Générative      | Google Gemini            | Génération de réponses naturelles     |
| Embeddings         | text-embedding-004       | Vectorisation du contenu              |
| WhatsApp           | Meta Business API        | Canal de communication                |
| Authentification   | JWT + bcrypt             | Sécurité entreprises                  |
| Conteneurisation   | Docker + Docker Compose  | Déploiement et isolation              |
| Reverse Proxy      | Nginx                    | Load balancing, SSL                   |

---

*Document généré le 07/03/2026 — Version 1.0.0*

-- Baseline migration for WhatsApp AI SaaS
-- Created: 2024

-- ============================================
-- ENUMS
-- ============================================

CREATE TYPE "OrderStatus" AS ENUM (
  'PENDING',
  'CONFIRMED',
  'PREPARING',
  'DELIVERED',
  'CANCELLED'
);

CREATE TYPE "ConversationStatus" AS ENUM (
  'ACTIVE',
  'CLOSED'
);

CREATE TYPE "MessageRole" AS ENUM (
  'USER',
  'BOT'
);

CREATE TYPE "UserRole" AS ENUM (
  'ADMIN',
  'MANAGER',
  'EMPLOYEE'
);

-- ============================================
-- TABLES
-- ============================================

-- Companies (entreprises clientes)
CREATE TABLE "companies" (
  "id" TEXT NOT NULL PRIMARY KEY DEFAULT cuid(),
  "name" TEXT NOT NULL,
  "whatsappNumber" TEXT NOT NULL UNIQUE,
  "phoneNumberId" TEXT NOT NULL UNIQUE,
  "waAccessToken" TEXT NOT NULL,
  "businessType" TEXT,
  "settings" JSONB NOT NULL DEFAULT '{}',
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Users (utilisateurs de l'entreprise)
CREATE TABLE "users" (
  "id" TEXT NOT NULL PRIMARY KEY DEFAULT cuid(),
  "email" TEXT NOT NULL UNIQUE,
  "passwordHash" TEXT NOT NULL,
  "name" TEXT,
  "role" "UserRole" NOT NULL DEFAULT 'EMPLOYEE',
  "companyId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "users_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Products (produits de l'entreprise)
CREATE TABLE "products" (
  "id" TEXT NOT NULL PRIMARY KEY DEFAULT cuid(),
  "companyId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "price" DECIMAL(10,2) NOT NULL,
  "category" TEXT,
  "isAvailable" BOOLEAN NOT NULL DEFAULT true,
  "imageUrl" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "products_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Customers (clients finaux)
CREATE TABLE "customers" (
  "id" TEXT NOT NULL PRIMARY KEY DEFAULT cuid(),
  "companyId" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "name" TEXT,
  "email" TEXT,
  "metadata" JSONB NOT NULL DEFAULT '{}',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "customers_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  UNIQUE ("companyId", "phone")
);

-- Conversations
CREATE TABLE "conversations" (
  "id" TEXT NOT NULL PRIMARY KEY DEFAULT cuid(),
  "companyId" TEXT NOT NULL,
  "customerId" TEXT NOT NULL,
  "status" "ConversationStatus" NOT NULL DEFAULT 'ACTIVE',
  "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "endedAt" TIMESTAMP(3),
  CONSTRAINT "conversations_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "conversations_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Messages
CREATE TABLE "messages" (
  "id" TEXT NOT NULL PRIMARY KEY DEFAULT cuid(),
  "conversationId" TEXT NOT NULL,
  "role" "MessageRole" NOT NULL,
  "content" TEXT NOT NULL,
  "waMessageId" TEXT,
  "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "messages_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "conversations"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Orders
CREATE TABLE "orders" (
  "id" TEXT NOT NULL PRIMARY KEY DEFAULT cuid(),
  "companyId" TEXT NOT NULL,
  "customerId" TEXT NOT NULL,
  "conversationId" TEXT,
  "totalAmount" DECIMAL(10,2) NOT NULL,
  "status" "OrderStatus" NOT NULL DEFAULT 'PENDING',
  "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "orders_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "orders_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "orders_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "conversations"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- Order Items
CREATE TABLE "order_items" (
  "id" TEXT NOT NULL PRIMARY KEY DEFAULT cuid(),
  "orderId" TEXT NOT NULL,
  "productId" TEXT NOT NULL,
  "quantity" INTEGER NOT NULL,
  "unitPrice" DECIMAL(10,2) NOT NULL,
  CONSTRAINT "order_items_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "order_items_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- Knowledge Base (pour RAG)
CREATE TABLE "knowledge_base" (
  "id" TEXT NOT NULL PRIMARY KEY DEFAULT cuid(),
  "companyId" TEXT NOT NULL,
  "content" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "metadata" JSONB NOT NULL DEFAULT '{}',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "knowledge_base_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- ============================================
-- INDEXES
-- ============================================

-- Users indexes
CREATE INDEX "users_companyId_idx" ON "users"("companyId");

-- Products indexes
CREATE INDEX "products_companyId_idx" ON "products"("companyId");
CREATE INDEX "products_category_idx" ON "products"("category");

-- Customers indexes
CREATE INDEX "customers_companyId_idx" ON "customers"("companyId");

-- Conversations indexes
CREATE INDEX "conversations_companyId_idx" ON "conversations"("companyId");
CREATE INDEX "conversations_customerId_idx" ON "conversations"("customerId");
CREATE INDEX "conversations_status_idx" ON "conversations"("status");

-- Messages indexes
CREATE INDEX "messages_conversationId_idx" ON "messages"("conversationId");
CREATE INDEX "messages_sentAt_idx" ON "messages"("sentAt");

-- Orders indexes
CREATE INDEX "orders_companyId_idx" ON "orders"("companyId");
CREATE INDEX "orders_customerId_idx" ON "orders"("customerId");
CREATE INDEX "orders_status_idx" ON "orders"("status");

-- Order Items indexes
CREATE INDEX "order_items_orderId_idx" ON "order_items"("orderId");
CREATE INDEX "order_items_productId_idx" ON "order_items"("productId");

-- Knowledge Base indexes
CREATE INDEX "knowledge_base_companyId_idx" ON "knowledge_base"("companyId");
CREATE INDEX "knowledge_base_type_idx" ON "knowledge_base"("type");

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON TABLE "companies" IS 'Entreprises clientes (restaurants, boutiques, salons)';
COMMENT ON TABLE "users" IS 'Utilisateurs/admin de chaque entreprise';
COMMENT ON TABLE "products" IS 'Produits proposés par les entreprises';
COMMENT ON TABLE "customers" IS 'Clients finaux qui commandent via WhatsApp';
COMMENT ON TABLE "conversations" IS 'Conversations WhatsApp entre clients et entreprises';
COMMENT ON TABLE "messages" IS 'Messages échangés dans les conversations';
COMMENT ON TABLE "orders" IS 'Commandes passées par les clients';
COMMENT ON TABLE "order_items" IS 'Articles composant chaque commande';
COMMENT ON TABLE "knowledge_base" IS 'Base de connaissances pour le système RAG';


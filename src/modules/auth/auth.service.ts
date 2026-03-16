import crypto from "node:crypto";
import prisma from "../../config/database.js";
import { env } from "../../config/env.js";

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  name?: string;
  companyName: string;
  whatsappNumber: string;
  phoneNumberId?: string;
  waAccessToken?: string;
  businessType?: string;
}

export class AuthService {
  async register(input: RegisterInput) {
    const client: any = prisma;
    if (!client.user || !client.company) {
      throw new Error("auth_disabled_in_sandbox");
    }

    const email = input.email.toLowerCase().trim();
    if (!email || !email.includes("@")) {
      throw new Error("invalid_email");
    }
    if (!input.password || input.password.length < 8) {
      throw new Error("weak_password");
    }
    if (!input.companyName?.trim()) {
      throw new Error("company_name_required");
    }
    if (!input.whatsappNumber?.trim()) {
      throw new Error("whatsapp_number_required");
    }

    const existing = await client.user.findUnique({ where: { email } });
    if (existing) {
      throw new Error("email_already_used");
    }

    // Lazy-load bcrypt/jsonwebtoken via require to avoid hard dependency in sandbox mode
    let bcrypt: any = null;
    let jwt: any = null;
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      bcrypt = require("bcryptjs");
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      jwt = require("jsonwebtoken");
    } catch {
      throw new Error("auth_dependencies_missing");
    }

    const passwordHash = await bcrypt.hash(input.password, 10);

    const createdCompany = await client.company.create({
      data: {
        name: input.companyName.trim(),
        whatsappNumber: input.whatsappNumber.trim(),
        phoneNumberId: input.phoneNumberId?.trim() || crypto.randomUUID(),
        waAccessToken: input.waAccessToken?.trim() || "",
        businessType: input.businessType?.trim() || undefined,
        users: {
          create: {
            email,
            passwordHash,
            name: input.name?.trim() || undefined,
            role: "ADMIN",
          },
        },
      },
      include: { users: true },
    });

    const createdUser = createdCompany.users?.[0];
    if (!createdUser) {
      throw new Error("user_create_failed");
    }

    const token = jwt.sign(
      {
        userId: createdUser.id,
        companyId: createdCompany.id,
        role: createdUser.role,
      },
      env.jwtSecret,
      { expiresIn: "7d" }
    );

    return {
      token,
      user: {
        id: createdUser.id,
        email: createdUser.email,
        name: createdUser.name,
        role: createdUser.role,
      },
      company: {
        id: createdCompany.id,
        name: createdCompany.name,
      },
    };
  }

  async login(input: LoginInput) {
    const client: any = prisma;
    if (!client.user) {
      throw new Error("auth_disabled_in_sandbox");
    }

    const user = await client.user.findUnique({
      where: { email: input.email.toLowerCase() },
      include: { company: true },
    });

    if (!user) {
      throw new Error("invalid_credentials");
    }

    // Lazy-load bcrypt/jsonwebtoken via require to avoid hard dependency in sandbox mode
    let bcrypt: any = null;
    let jwt: any = null;
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      bcrypt = require("bcryptjs");
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      jwt = require("jsonwebtoken");
    } catch {
      throw new Error("auth_dependencies_missing");
    }

    const ok = await bcrypt.compare(input.password, user.passwordHash);
    if (!ok) {
      throw new Error("invalid_credentials");
    }

    const token = jwt.sign(
      {
        userId: user.id,
        companyId: user.companyId,
        role: user.role,
      },
      env.jwtSecret,
      { expiresIn: "7d" }
    );

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      company: {
        id: user.company.id,
        name: user.company.name,
      },
    };
  }
}

export const authService = new AuthService();

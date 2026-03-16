import prisma from "../../config/database.js";
import { env } from "../../config/env.js";
export class AuthService {
    async login(input) {
        const client = prisma;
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
        let bcrypt = null;
        let jwt = null;
        try {
            // eslint-disable-next-line @typescript-eslint/no-var-requires
            bcrypt = require("bcryptjs");
            // eslint-disable-next-line @typescript-eslint/no-var-requires
            jwt = require("jsonwebtoken");
        }
        catch {
            throw new Error("auth_dependencies_missing");
        }
        const ok = await bcrypt.compare(input.password, user.passwordHash);
        if (!ok) {
            throw new Error("invalid_credentials");
        }
        const token = jwt.sign({
            userId: user.id,
            companyId: user.companyId,
            role: user.role,
        }, env.jwtSecret, { expiresIn: "7d" });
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
//# sourceMappingURL=auth.service.js.map
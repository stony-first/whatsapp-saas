export interface LoginInput {
    email: string;
    password: string;
}
export declare class AuthService {
    login(input: LoginInput): Promise<{
        token: any;
        user: {
            id: any;
            email: any;
            name: any;
            role: any;
        };
        company: {
            id: any;
            name: any;
        };
    }>;
}
export declare const authService: AuthService;
//# sourceMappingURL=auth.service.d.ts.map
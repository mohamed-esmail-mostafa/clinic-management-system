import { Clinic } from "./clinic";
import { PaginationLink } from "./patient";
import { Role } from "./role";

export type User = {
    id: number;
    name: string;
    email: string;
    avatar?: string | null;
    avatar_public_id?: string | null;
    phone?: string | null;
    role_id?: number | null;
    email_verified_at: string | null;
    two_factor_confirmed_at?: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
    clinics?: Clinic[];
    role?: Role | null;
};

export interface PaginatedUsers {
    data: User[];
    current_page: number;
    first_page_url: string;
    from: number | null;
    last_page: number;
    last_page_url: string;
    links: PaginationLink[];
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number | null;
    total: number;
}

export interface UserStats {
    total: number;
    with_role: number;
    without_role: number;
}

export type Auth = {
    user: User | null;
};

export type Passkey = {
    id: number;
    name: string;
    authenticator: string | null;
    created_at_diff: string;
    last_used_at_diff: string | null;
};

export type TwoFactorSetupData = {
    svg: string;
    url: string;
};

export type TwoFactorSecretKey = {
    secretKey: string;
};

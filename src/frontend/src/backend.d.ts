import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Link {
    id: bigint;
    url: string;
    title: string;
    active: boolean;
    order: bigint;
    platform: string;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addLink(title: string, url: string, platform: string): Promise<bigint>;
    adminLogin(password: string): Promise<boolean>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteLink(id: bigint): Promise<void>;
    getActiveLinks(): Promise<Array<Link>>;
    getAllLinks(): Promise<Array<Link>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    reorderLink(id: bigint, newOrder: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    toggleLink(id: bigint): Promise<void>;
    updateLink(id: bigint, title: string, url: string, platform: string): Promise<void>;
}

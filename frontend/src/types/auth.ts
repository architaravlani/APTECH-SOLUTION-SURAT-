/**
 * Represents a User in the system.
 * 
 * @property id - Unique identifier (UUID).
 * @property name - Full name of the user.
 * @property email - User's email address.
 */
export interface User {
    id: string;
    name: string;
    email: string;
}

export interface AuthResponse {
    success: boolean;
    data: {
        token: string;
        user: User;
    };
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface RegisterCredentials {
    name: string;
    email: string;
    password: string;
}

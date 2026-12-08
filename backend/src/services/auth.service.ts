import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/user.model';
import { config } from '../config/env';
import { AppError } from '../utils/errors';

/**
 * Service class for handling Authentication logic.
 * Follows the Singleton pattern for consistent instance usage.
 */
export class AuthService {
    /**
     * Registers a new user in the system.
     * @param data - User registration data (name, email, password)
     * @returns Created user object (excluding password)
     * @throws AppError if user already exists
     */
    public async register(data: any) {
        const existingUser = await UserModel.findByEmail(data.email);
        if (existingUser) {
            throw new Error('User already exists');
        }

        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(data.password, salt);

        const user = await UserModel.create({
            name: data.name,
            email: data.email,
            password_hash,
        });

        return { id: user.id, name: user.name, email: user.email };
    }

    /**
     * Authenticates a user and generates a JWT token.
     * @param data - Login credentials (email, password)
     * @returns Object containing the JWT token and user details
     * @throws AppError if credentials are invalid
     */
    public async login(data: any) {
        const user = await UserModel.findByEmail(data.email);
        if (!user) {
            throw new Error('Invalid credentials');
        }

        const isMatch = await bcrypt.compare(data.password, user.password_hash);
        if (!isMatch) {
            throw new Error('Invalid credentials');
        }

        const token = jwt.sign(
            { userId: user.id },
            config.JWT_SECRET as string,
            { expiresIn: config.JWT_EXPIRES_IN } as jwt.SignOptions
        );

        return { token, user: { id: user.id, name: user.name, email: user.email } };
    }
}

export const authService = new AuthService();

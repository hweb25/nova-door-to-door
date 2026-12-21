import { createClient } from "@supabase/supabase-js";
import { Express, Request, Response, NextFunction } from "express";
import { supabase } from "./supabase";
import bcrypt from "bcrypt";

export async function hashPassword(password: string) {
  return await bcrypt.hash(password, 10);
}

export async function comparePasswords(supplied: string, stored: string) {
  return await bcrypt.compare(supplied, stored);
}

// Extend Express Request to include user info
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: string;
        full_name?: string;
      };
    }
  }
}

// Public endpoints that don't require authentication
const PUBLIC_PATHS = [
  "/auth/login",
  "/auth/logout",
  "/leaderboard",
  "/top-performers",
  "/preview",
  "/test-supabase",
];

// Paths that allow both authenticated and unauthenticated access
const OPTIONAL_AUTH_PATHS = [
  "/donor-addresses",
  "/collectors",
  "/dashboard/summary",
];

function isPublicPath(path: string): boolean {
  return PUBLIC_PATHS.some(p => path === p || path.startsWith(p + "/"));
}

function isOptionalAuthPath(path: string): boolean {
  return OPTIONAL_AUTH_PATHS.some(p => path === p || path.startsWith(p + "/"));
}

export function setupSimpleAuth(app: Express) {
  // Login endpoint
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
      }

      console.log('Login attempt for:', email);

      // Use Supabase Auth for authentication
      const { data: authData, error: authError } = await createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } }).auth.signInWithPassword({
        email,
        password
      });

      if (authError || !authData.user) {
        console.log('Supabase Auth failed:', authError?.message);
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Also fetch user profile from users table for role/bureau info
      const { data: profile } = await supabase
        .from('users')
        .select('id, role, bureau_id, full_name, username, profile_image')
        .eq('email', email)
        .single();

      console.log('Login successful via Supabase Auth:', email);

      const userInfo = {
        id: authData.user.id,
        username: profile?.username || authData.user.email?.split('@')[0] || 'user',
        email: authData.user.email,
        full_name: profile?.full_name || authData.user.user_metadata?.full_name || authData.user.email,
        role: profile?.role || authData.user.user_metadata?.role || 'user',
        bureau_id: profile?.bureau_id || null,
        profile_image: profile?.profile_image || null,
        access_token: authData.session?.access_token,
        created_at: authData.user.created_at,
        updated_at: authData.user.updated_at
      };

      res.json(userInfo);

    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Logout endpoint
  app.post("/api/auth/logout", async (req, res) => {
    try {
      // Sessions live in the browser; the shared server client never signs in.
    } catch (e) {
      // Ignore signout errors
    }
    res.json({ message: "Logout successful" });
  });

  // Authentication middleware - validates Bearer token from Supabase
  app.use("/api", async (req: Request, res: Response, next: NextFunction) => {
    const path = req.path;

    // Always allow public endpoints
    if (isPublicPath(path)) {
      return next();
    }

    // Try to extract and validate the auth token
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (token) {
      try {
        const { data: { user }, error } = await supabase.auth.getUser(token);
        if (!error && user) {
          req.user = {
            id: user.id,
            email: user.email || '',
            role: user.user_metadata?.role || 'user',
            full_name: user.user_metadata?.full_name,
          };
        }
      } catch (err) {
        // Token validation failed - continue without user
        console.warn('Token validation failed:', (err as Error).message);
      }
    }

    // For optional-auth paths, allow access even without valid token
    if (isOptionalAuthPath(path)) {
      return next();
    }

    // For all other paths, require authentication
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    next();
  });
}

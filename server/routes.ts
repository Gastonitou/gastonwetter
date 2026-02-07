import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, loginSchema, insertMessageSchema, insertBlockSchema, insertReportSchema } from "@shared/schema";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import crypto from "crypto";
import { sendVerificationEmail } from "./email";
import { stripeService } from "./stripeService";
import { getStripePublishableKey } from "./stripeClient";

const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');

const updateProfileSchema = z.object({
  name: z.string().min(1).optional(),
  gender: z.enum(["Mann", "Frau"]).optional(),
  age: z.number().min(18).max(120).optional(),
  city: z.string().min(1).optional(),
  country: z.string().min(2).max(2).optional(),
  bio: z.string().max(500).optional(),
  profileImage: z.string().optional(),
  profileImages: z.array(z.string().nullable()).max(6).optional().transform(arr => arr?.filter(Boolean) as string[] | undefined),
  religiosity: z.enum(["Praktizierend", "Moderat", "Religiös"]).optional(),
  intent: z.enum(["Ernsthaft", "Heirat"]).optional(),
  occupation: z.string().max(100).optional(),
  education: z.string().max(100).optional(),
  height: z.number().min(100).max(250).optional(),
  livingAlone: z.boolean().optional(),
  aboutMe: z.string().max(1000).optional(),
  idealPartner: z.string().max(1000).optional(),
  hasChildren: z.boolean().optional(),
  wantsChildren: z.enum(["Ja", "Nein", "Vielleicht"]).optional(),
  smoking: z.enum(["Nie", "Gelegentlich", "Regelmäßig"]).optional(),
  quizAnswers: z.string().optional(),
  quizCompleted: z.boolean().optional(),
  videoIntro: z.string().nullable().optional(),
});

interface AuthRequest extends Request {
  userId?: string;
}

function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const token = authHeader.split(" ")[1];
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    req.userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid token" });
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Auth Routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const parsed = insertUserSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.errors });
      }

      const existingUser = await storage.getUserByEmail(parsed.data.email);
      if (existingUser) {
        return res.status(400).json({ error: "Email already exists" });
      }

      const hashedPassword = await bcrypt.hash(parsed.data.password, 10);
      const user = await storage.createUser({
        ...parsed.data,
        password: hashedPassword
      });

      const verificationToken = await storage.createVerificationToken(user.id);
      
      const baseUrl = `${req.protocol}://${req.get('host')}`;
      await sendVerificationEmail(user.email, user.name, verificationToken.token, baseUrl);

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });
      const { password, ...userWithoutPassword } = user;
      
      res.json({ user: userWithoutPassword, token, message: "Bitte bestätige deine E-Mail-Adresse" });
    } catch (error) {
      console.error("Register error:", error);
      res.status(500).json({ error: "Registration failed" });
    }
  });

  app.get("/api/auth/verify", async (req, res) => {
    try {
      const token = typeof req.query.token === 'string' ? req.query.token : undefined;
      
      if (!token) {
        return res.status(400).json({ error: "Token required" });
      }

      const verificationToken = await storage.getVerificationToken(token);
      
      if (!verificationToken) {
        return res.status(400).json({ error: "Invalid or expired token" });
      }

      if (new Date() > verificationToken.expiresAt) {
        await storage.deleteVerificationToken(token);
        return res.status(400).json({ error: "Token expired" });
      }

      await storage.verifyUser(verificationToken.userId);
      await storage.deleteVerificationToken(token);

      res.json({ success: true, message: "E-Mail erfolgreich bestätigt" });
    } catch (error) {
      console.error("Verification error:", error);
      res.status(500).json({ error: "Verification failed" });
    }
  });

  app.post("/api/auth/resend-verification", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const user = await storage.getUser(req.userId!);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      if (user.verified) {
        return res.status(400).json({ error: "Already verified" });
      }

      const verificationToken = await storage.createVerificationToken(user.id);
      const baseUrl = `${req.protocol}://${req.get('host')}`;
      await sendVerificationEmail(user.email, user.name, verificationToken.token, baseUrl);

      res.json({ success: true, message: "Verifizierungs-E-Mail erneut gesendet" });
    } catch (error) {
      console.error("Resend verification error:", error);
      res.status(500).json({ error: "Failed to resend verification email" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.errors });
      }

      const user = await storage.getUserByEmail(parsed.data.email);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const validPassword = await bcrypt.compare(parsed.data.password, user.password);
      if (!validPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });
      const { password, ...userWithoutPassword } = user;
      
      res.json({ user: userWithoutPassword, token });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Login failed" });
    }
  });

  // Profile Routes
  app.get("/api/profile", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const user = await storage.getUser(req.userId!);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ error: "Failed to get profile" });
    }
  });

  app.patch("/api/profile", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const parsed = updateProfileSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.errors });
      }
      
      const user = await storage.updateUser(req.userId!, parsed.data);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  // Discovery Routes
  app.get("/api/discover", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const country = typeof req.query.country === 'string' ? req.query.country : undefined;
      const religiosity = typeof req.query.religiosity === 'string' ? req.query.religiosity : undefined;
      const minAge = typeof req.query.minAge === 'string' ? parseInt(req.query.minAge) : undefined;
      const maxAge = typeof req.query.maxAge === 'string' ? parseInt(req.query.maxAge) : undefined;
      
      const users = await storage.getDiscoverUsers(req.userId!, {
        country,
        religiosity,
        minAge,
        maxAge
      });

      const usersWithoutPasswords = users.map(({ password, ...user }) => user);
      res.json(usersWithoutPasswords);
    } catch (error) {
      res.status(500).json({ error: "Failed to get users" });
    }
  });

  app.get("/api/users/:id", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const user = await storage.getUser(req.params.id as string);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ error: "Failed to get user" });
    }
  });

  // Like Routes
  app.post("/api/likes", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const { toUserId } = req.body;
      
      if (!toUserId) {
        return res.status(400).json({ error: "toUserId required" });
      }

      const user = await storage.checkAndResetSwipes(req.userId!);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      if (!user.isPremium && (user.dailySwipesRemaining ?? 0) <= 0) {
        return res.status(403).json({ 
          error: "Keine Swipes mehr übrig", 
          code: "SWIPE_LIMIT_REACHED",
          swipesRemaining: 0 
        });
      }

      const isBlocked = await storage.isBlocked(req.userId!, toUserId);
      if (isBlocked) {
        return res.status(400).json({ error: "User is blocked" });
      }

      const existingLike = await storage.getLike(req.userId!, toUserId);
      if (existingLike) {
        return res.status(400).json({ error: "Already liked" });
      }

      const like = await storage.createLike(req.userId!, toUserId);
      
      if (!user.isPremium) {
        await storage.decrementSwipes(req.userId!);
      }
      
      const isMutual = await storage.checkMutualLike(req.userId!, toUserId);
      let match = null;
      
      if (isMutual) {
        match = await storage.createMatch(req.userId!, toUserId);
      }

      const updatedUser = await storage.getUser(req.userId!);
      res.json({ 
        like, 
        match, 
        isMutual,
        swipesRemaining: updatedUser?.isPremium ? -1 : (updatedUser?.dailySwipesRemaining ?? 0)
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to create like" });
    }
  });

  // Swipe status
  app.get("/api/swipes/status", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const user = await storage.checkAndResetSwipes(req.userId!);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      res.json({
        swipesRemaining: user.isPremium ? -1 : (user.dailySwipesRemaining ?? 10),
        isPremium: user.isPremium,
        lastReset: user.lastSwipeReset
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to get swipe status" });
    }
  });

  // Who liked me (Premium only)
  app.get("/api/likes/received", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const user = await storage.getUser(req.userId!);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      if (!user.isPremium) {
        const likesCount = (await storage.getLikesReceived(req.userId!)).length;
        return res.json({ 
          likes: [], 
          count: likesCount, 
          isPremium: false,
          message: "Werde Premium um zu sehen, wer dich mag!" 
        });
      }

      const likes = await storage.getLikesReceived(req.userId!);
      const likesWithUsers = await Promise.all(
        likes.map(async (like) => {
          const fromUser = await storage.getUser(like.fromUserId);
          if (!fromUser) return null;
          const { password, ...userWithoutPassword } = fromUser;
          return { ...like, fromUser: userWithoutPassword };
        })
      );

      res.json({ 
        likes: likesWithUsers.filter(Boolean), 
        count: likes.length, 
        isPremium: true 
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to get likes" });
    }
  });

  // Match Routes
  app.get("/api/matches", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const matches = await storage.getMatchesForUser(req.userId!);
      
      const matchesWithUsers = await Promise.all(
        matches.map(async (match) => {
          const otherUserId = match.user1Id === req.userId ? match.user2Id : match.user1Id;
          const otherUser = await storage.getUser(otherUserId);
          const { password, ...userWithoutPassword } = otherUser!;
          return { ...match, otherUser: userWithoutPassword };
        })
      );

      res.json(matchesWithUsers);
    } catch (error) {
      res.status(500).json({ error: "Failed to get matches" });
    }
  });

  // Message Routes
  app.get("/api/matches/:matchId/messages", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const matchId = req.params.matchId as string;
      const match = await storage.getMatchById(matchId);
      
      if (!match || (match.user1Id !== req.userId && match.user2Id !== req.userId)) {
        return res.status(404).json({ error: "Match not found" });
      }

      const messages = await storage.getMessagesForMatch(matchId);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to get messages" });
    }
  });

  app.post("/api/matches/:matchId/messages", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const matchId = req.params.matchId as string;
      const match = await storage.getMatchById(matchId);
      
      if (!match || (match.user1Id !== req.userId && match.user2Id !== req.userId)) {
        return res.status(404).json({ error: "Match not found" });
      }

      const { content, messageType } = req.body;
      if (!content) {
        return res.status(400).json({ error: "Content required" });
      }

      const message = await storage.createMessage(matchId, req.userId!, content, messageType || 'text');
      res.json(message);
    } catch (error) {
      res.status(500).json({ error: "Failed to send message" });
    }
  });

  // Block Routes
  app.post("/api/blocks", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const { blockedId, reason } = req.body;
      
      if (!blockedId) {
        return res.status(400).json({ error: "blockedId required" });
      }

      const block = await storage.createBlock(req.userId!, blockedId, reason);
      res.json(block);
    } catch (error) {
      res.status(500).json({ error: "Failed to block user" });
    }
  });

  // Report Routes
  app.post("/api/reports", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const result = insertReportSchema.safeParse({
        ...req.body,
        reporterId: req.userId,
      });

      if (!result.success) {
        return res.status(400).json({ error: "Invalid report data", details: result.error.flatten() });
      }

      const report = await storage.createReport(result.data);
      res.json(report);
    } catch (error) {
      res.status(500).json({ error: "Failed to create report" });
    }
  });

  // Stripe Premium Routes
  app.get("/api/stripe/publishable-key", async (_req, res) => {
    try {
      const publishableKey = await getStripePublishableKey();
      res.json({ publishableKey });
    } catch (error) {
      res.status(500).json({ error: "Failed to get Stripe key" });
    }
  });

  app.get("/api/stripe/products", async (_req, res) => {
    try {
      const products = await stripeService.listProductsWithPrices();
      const productsMap = new Map();
      for (const row of products as any[]) {
        if (!productsMap.has(row.product_id)) {
          productsMap.set(row.product_id, {
            id: row.product_id,
            name: row.product_name,
            description: row.product_description,
            active: row.product_active,
            metadata: row.product_metadata,
            prices: []
          });
        }
        if (row.price_id) {
          productsMap.get(row.product_id).prices.push({
            id: row.price_id,
            unit_amount: row.unit_amount,
            currency: row.currency,
            recurring: row.recurring,
            active: row.price_active,
          });
        }
      }
      res.json({ data: Array.from(productsMap.values()) });
    } catch (error) {
      res.status(500).json({ error: "Failed to get products" });
    }
  });

  app.post("/api/stripe/checkout", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const user = await storage.getUser(req.userId!);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const { priceId } = req.body;
      if (!priceId) {
        return res.status(400).json({ error: "Price ID required" });
      }

      let customerId = user.stripeCustomerId;
      if (!customerId) {
        const customer = await stripeService.createCustomer(user.email, user.id, user.name);
        await storage.updateUserStripeInfo(user.id, { stripeCustomerId: customer.id });
        customerId = customer.id;
      }

      const session = await stripeService.createCheckoutSession(
        customerId,
        priceId,
        `${req.protocol}://${req.get('host')}/premium/success`,
        `${req.protocol}://${req.get('host')}/premium`
      );

      res.json({ url: session.url });
    } catch (error) {
      console.error("Checkout error:", error);
      res.status(500).json({ error: "Failed to create checkout session" });
    }
  });

  app.get("/api/stripe/subscription", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const user = await storage.getUser(req.userId!);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      if (!user.stripeCustomerId) {
        return res.json({ subscription: null, isPremium: false });
      }

      const subscription = await stripeService.getActiveSubscriptionForCustomer(user.stripeCustomerId);
      res.json({ 
        subscription, 
        isPremium: user.isPremium || !!subscription 
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to get subscription" });
    }
  });

  app.post("/api/stripe/portal", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const user = await storage.getUser(req.userId!);
      if (!user || !user.stripeCustomerId) {
        return res.status(400).json({ error: "No subscription found" });
      }

      const session = await stripeService.createCustomerPortalSession(
        user.stripeCustomerId,
        `${req.protocol}://${req.get('host')}/settings`
      );

      res.json({ url: session.url });
    } catch (error) {
      res.status(500).json({ error: "Failed to create portal session" });
    }
  });

  return httpServer;
}

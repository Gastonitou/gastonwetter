import { 
  type User, type InsertUser, type Like, type Match, type Message, type Block, type VerificationToken, type Report, type InsertReport,
  users, likes, matches, messages, blocks, verificationTokens, reports 
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, ne, notInArray, desc, asc, lt } from "drizzle-orm";
import crypto from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, data: Partial<User>): Promise<User | undefined>;
  getDiscoverUsers(userId: string, filters?: { country?: string; religiosity?: string; minAge?: number; maxAge?: number }): Promise<User[]>;
  
  // Likes
  createLike(fromUserId: string, toUserId: string): Promise<Like>;
  getLike(fromUserId: string, toUserId: string): Promise<Like | undefined>;
  checkMutualLike(fromUserId: string, toUserId: string): Promise<boolean>;
  
  // Matches
  createMatch(user1Id: string, user2Id: string): Promise<Match>;
  getMatchesForUser(userId: string): Promise<Match[]>;
  getMatchById(matchId: string): Promise<Match | undefined>;
  
  // Messages
  createMessage(matchId: string, senderId: string, content: string, messageType?: string): Promise<Message>;
  getMessagesForMatch(matchId: string): Promise<Message[]>;
  
  // Blocks
  createBlock(blockerId: string, blockedId: string, reason?: string): Promise<Block>;
  getBlockedUsers(userId: string): Promise<string[]>;
  isBlocked(userId1: string, userId2: string): Promise<boolean>;
  
  // Verification Tokens
  createVerificationToken(userId: string): Promise<VerificationToken>;
  getVerificationToken(token: string): Promise<VerificationToken | undefined>;
  deleteVerificationToken(token: string): Promise<void>;
  verifyUser(userId: string): Promise<User | undefined>;
  
  // Reports
  createReport(report: InsertReport): Promise<Report>;
  getReportsForUser(userId: string): Promise<Report[]>;
  
  // Stripe
  updateUserStripeInfo(id: string, stripeInfo: { stripeCustomerId?: string; stripeSubscriptionId?: string; isPremium?: boolean }): Promise<User | undefined>;
  getUserByStripeCustomerId(stripeCustomerId: string): Promise<User | undefined>;
  
  // Premium Features
  getLikesReceived(userId: string): Promise<Like[]>;
  decrementSwipes(userId: string): Promise<User | undefined>;
  resetDailySwipes(userId: string): Promise<User | undefined>;
  checkAndResetSwipes(userId: string): Promise<User | undefined>;
}

export class DatabaseStorage implements IStorage {
  
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, data: Partial<User>): Promise<User | undefined> {
    const [user] = await db.update(users).set(data).where(eq(users.id, id)).returning();
    return user;
  }

  async updateUserStripeInfo(id: string, stripeInfo: { stripeCustomerId?: string; stripeSubscriptionId?: string; isPremium?: boolean }): Promise<User | undefined> {
    const [user] = await db.update(users).set(stripeInfo).where(eq(users.id, id)).returning();
    return user;
  }

  async getDiscoverUsers(userId: string, filters?: { country?: string; religiosity?: string; minAge?: number; maxAge?: number }): Promise<User[]> {
    const blockedIds = await this.getBlockedUsers(userId);
    
    let query = db.select().from(users).where(
      and(
        ne(users.id, userId),
        eq(users.isActive, true),
        blockedIds.length > 0 ? notInArray(users.id, blockedIds) : undefined
      )
    );

    const result = await query;
    
    return result.filter(user => {
      if (filters?.country && filters.country !== "all" && !user.country.includes(filters.country)) return false;
      if (filters?.religiosity && filters.religiosity !== "all" && user.religiosity !== filters.religiosity) return false;
      if (filters?.minAge && user.age < filters.minAge) return false;
      if (filters?.maxAge && user.age > filters.maxAge) return false;
      return true;
    });
  }

  async createLike(fromUserId: string, toUserId: string): Promise<Like> {
    const [like] = await db.insert(likes).values({ fromUserId, toUserId }).returning();
    return like;
  }

  async getLike(fromUserId: string, toUserId: string): Promise<Like | undefined> {
    const [like] = await db.select().from(likes).where(
      and(eq(likes.fromUserId, fromUserId), eq(likes.toUserId, toUserId))
    );
    return like;
  }

  async checkMutualLike(fromUserId: string, toUserId: string): Promise<boolean> {
    const reverseLike = await this.getLike(toUserId, fromUserId);
    return !!reverseLike;
  }

  async createMatch(user1Id: string, user2Id: string): Promise<Match> {
    const [match] = await db.insert(matches).values({ user1Id, user2Id }).returning();
    return match;
  }

  async getMatchesForUser(userId: string): Promise<Match[]> {
    return await db.select().from(matches).where(
      or(eq(matches.user1Id, userId), eq(matches.user2Id, userId))
    ).orderBy(desc(matches.createdAt));
  }

  async getMatchById(matchId: string): Promise<Match | undefined> {
    const [match] = await db.select().from(matches).where(eq(matches.id, matchId));
    return match;
  }

  async createMessage(matchId: string, senderId: string, content: string, messageType: string = 'text'): Promise<Message> {
    const [message] = await db.insert(messages).values({ matchId, senderId, content, messageType }).returning();
    return message;
  }

  async getMessagesForMatch(matchId: string): Promise<Message[]> {
    return await db.select().from(messages).where(eq(messages.matchId, matchId)).orderBy(asc(messages.createdAt));
  }

  async createBlock(blockerId: string, blockedId: string, reason?: string): Promise<Block> {
    const [block] = await db.insert(blocks).values({ blockerId, blockedId, reason }).returning();
    return block;
  }

  async getBlockedUsers(userId: string): Promise<string[]> {
    const blockedByMe = await db.select().from(blocks).where(eq(blocks.blockerId, userId));
    const blockedMe = await db.select().from(blocks).where(eq(blocks.blockedId, userId));
    
    const blockedIds = new Set([
      ...blockedByMe.map(b => b.blockedId),
      ...blockedMe.map(b => b.blockerId)
    ]);
    
    return Array.from(blockedIds);
  }

  async isBlocked(userId1: string, userId2: string): Promise<boolean> {
    const [block] = await db.select().from(blocks).where(
      or(
        and(eq(blocks.blockerId, userId1), eq(blocks.blockedId, userId2)),
        and(eq(blocks.blockerId, userId2), eq(blocks.blockedId, userId1))
      )
    );
    return !!block;
  }

  async createVerificationToken(userId: string): Promise<VerificationToken> {
    await db.delete(verificationTokens).where(eq(verificationTokens.userId, userId));
    
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    
    const [verificationToken] = await db.insert(verificationTokens).values({
      userId,
      token,
      expiresAt,
    }).returning();
    
    return verificationToken;
  }

  async getVerificationToken(token: string): Promise<VerificationToken | undefined> {
    const [verificationToken] = await db.select().from(verificationTokens).where(
      eq(verificationTokens.token, token)
    );
    return verificationToken;
  }

  async deleteVerificationToken(token: string): Promise<void> {
    await db.delete(verificationTokens).where(eq(verificationTokens.token, token));
  }

  async verifyUser(userId: string): Promise<User | undefined> {
    const [user] = await db.update(users).set({ verified: true }).where(eq(users.id, userId)).returning();
    return user;
  }

  async createReport(report: InsertReport): Promise<Report> {
    const [newReport] = await db.insert(reports).values(report).returning();
    return newReport;
  }

  async getReportsForUser(userId: string): Promise<Report[]> {
    return await db.select().from(reports).where(eq(reports.reportedId, userId));
  }

  async getUserByStripeCustomerId(stripeCustomerId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.stripeCustomerId, stripeCustomerId));
    return user;
  }

  async getLikesReceived(userId: string): Promise<Like[]> {
    return await db.select().from(likes).where(eq(likes.toUserId, userId)).orderBy(desc(likes.createdAt));
  }

  async decrementSwipes(userId: string): Promise<User | undefined> {
    const user = await this.getUser(userId);
    if (!user) return undefined;
    
    const newCount = Math.max(0, (user.dailySwipesRemaining ?? 10) - 1);
    const [updated] = await db.update(users)
      .set({ dailySwipesRemaining: newCount })
      .where(eq(users.id, userId))
      .returning();
    return updated;
  }

  async resetDailySwipes(userId: string): Promise<User | undefined> {
    const [user] = await db.update(users)
      .set({ dailySwipesRemaining: 10, lastSwipeReset: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async checkAndResetSwipes(userId: string): Promise<User | undefined> {
    const user = await this.getUser(userId);
    if (!user) return undefined;
    
    const lastReset = user.lastSwipeReset ? new Date(user.lastSwipeReset) : new Date(0);
    const now = new Date();
    const hoursSinceReset = (now.getTime() - lastReset.getTime()) / (1000 * 60 * 60);
    
    if (hoursSinceReset >= 24) {
      return await this.resetDailySwipes(userId);
    }
    return user;
  }
}

export const storage = new DatabaseStorage();

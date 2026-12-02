import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone").default(""),
  passwordHash: text("password_hash").notNull(),
  preferredLanguage: text("preferred_language").default("RU").notNull(),
  preferredCurrency: text("preferred_currency").default("USD").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  bookingCode: text("booking_code").notNull(),
  category: text("category").notNull().default("flights"),
  itemId: text("item_id").notNull(),
  airline: text("airline").notNull(),
  fromCity: text("from_city").notNull(),
  fromCode: text("from_code").notNull(),
  toCity: text("to_city").notNull(),
  toCode: text("to_code").notNull(),
  departTime: text("depart_time").notNull(),
  arriveTime: text("arrive_time").notNull(),
  departDate: text("depart_date").notNull(),
  returnDate: text("return_date").default(""),
  duration: text("duration").notNull(),
  passengerName: text("passenger_name").notNull(),
  passengerPassport: text("passenger_passport").notNull(),
  passengerEmail: text("passenger_email").notNull(),
  passengerPhone: text("passenger_phone").notNull(),
  passengersCount: integer("passengers_count").notNull().default(1),
  cabinClass: text("cabin_class").notNull().default("economy"),
  priceUsd: integer("price_usd").notNull(),
  currency: text("currency").notNull().default("USD"),
  formattedTotal: text("formatted_total").notNull(),
  status: text("status").notNull().default("confirmed"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const favorites = pgTable("favorites", {
  id: serial("id").primaryKey(),
  sessionKey: text("session_key").notNull(),
  itemType: text("item_type").notNull(),
  itemId: text("item_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const priceAlerts = pgTable("price_alerts", {
  id: serial("id").primaryKey(),
  email: text("email").notNull(),
  fromCode: text("from_code").notNull(),
  toCode: text("to_code").notNull(),
  targetPriceUsd: integer("target_price_usd").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

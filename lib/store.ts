"use client";

// Fake data layer: wishlists and bookings live in this browser only.
// /replica-backend replaces these functions with server calls; screens keep the same API.

import { useSyncExternalStore } from "react";

export type Booking = {
  id: string;
  listingId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  total: number;
  status: "confirmed" | "cancelled";
  createdAt: string;
};

const KEYS = { saved: "sarai.saved", bookings: "sarai.bookings" };
const NO_IDS: string[] = [];
const NO_BOOKINGS: Booking[] = [];
const cache = new Map<string, unknown>();
const listeners = new Set<() => void>();

function read<T>(key: string, fallback: T): T {
  if (cache.has(key)) return cache.get(key) as T;
  let value = fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) value = JSON.parse(raw) as T;
  } catch {
    // storage blocked or corrupt: fall back to empty
  }
  cache.set(key, value);
  return value;
}

function write<T>(key: string, value: T) {
  cache.set(key, value);
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // keep the in-memory copy for this visit
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useSaved() {
  return useSyncExternalStore(subscribe, () => read(KEYS.saved, NO_IDS), () => NO_IDS);
}

export function toggleSaved(id: string) {
  const saved = read(KEYS.saved, NO_IDS);
  write(KEYS.saved, saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id]);
}

export function useBookings() {
  return useSyncExternalStore(subscribe, () => read(KEYS.bookings, NO_BOOKINGS), () => NO_BOOKINGS);
}

export function isAvailable(bookings: Booking[], listingId: string, checkIn: string, checkOut: string) {
  return !bookings.some(
    (b) => b.listingId === listingId && b.status === "confirmed" && checkIn < b.checkOut && checkOut > b.checkIn,
  );
}

export function createBooking(input: Omit<Booking, "id" | "status" | "createdAt">) {
  const bookings = read(KEYS.bookings, NO_BOOKINGS);
  if (!isAvailable(bookings, input.listingId, input.checkIn, input.checkOut)) return null;
  const booking: Booking = { ...input, id: crypto.randomUUID(), status: "confirmed", createdAt: new Date().toISOString() };
  write(KEYS.bookings, [booking, ...bookings]);
  return booking;
}

export function cancelBooking(id: string) {
  write(
    KEYS.bookings,
    read(KEYS.bookings, NO_BOOKINGS).map((b) => (b.id === id ? { ...b, status: "cancelled" as const } : b)),
  );
}

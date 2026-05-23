import type { Timestamp } from "firebase/firestore";

export type IsoDateString = string;
export type UserId = string;
export type HouseholdId = string;
export type WeekId = string;
export type FirestoreTimestamp = Timestamp | null;

export type DayOfWeek =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

export type MealSlot = "breakfast" | "lunch" | "dinner";

export type AppUser = {
  id: UserId;
  displayName: string;
  email: string;
  householdId?: HouseholdId;
};

export type UserProfile = {
  uid: UserId;
  email: string;
  displayName: string;
  createdAt: IsoDateString;
  updatedAt: IsoDateString;
};

export type MealPlan = {
  id: string;
  name: string;
  weekStartDate: IsoDateString;
  shoppingDate: IsoDateString | null;
  ownerId: UserId;
  memberIds: UserId[];
  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;
};

export type Meal = {
  id: string;
  mealPlanId: string;
  dayOfWeek: DayOfWeek;
  mealSlot: MealSlot;
  title: string;
  note: string;
  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;
};

export type ShoppingItem = {
  id: string;
  mealPlanId: string;
  name: string;
  quantity: string;
  category: string;
  checked: boolean;
  note: string;
  createdBy: UserId;
  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;
};

export type Household = {
  id: HouseholdId;
  name: string;
  memberIds: UserId[];
  createdAt: IsoDateString;
  updatedAt: IsoDateString;
};

export type ShoppingWeek = {
  id: WeekId;
  householdId: HouseholdId;
  weekStartsOn: IsoDateString;
  shoppingDate: IsoDateString | null;
  createdAt: IsoDateString;
  updatedAt: IsoDateString;
};

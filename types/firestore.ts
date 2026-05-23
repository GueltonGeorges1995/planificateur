import type {
  AppUser,
  Household,
  Meal,
  MealPlan,
  ShoppingItem,
  ShoppingWeek,
  UserProfile,
} from "@/types/planner";

export type FirestoreDocument<T> = T & {
  id: string;
};

export type FirestoreSchema = {
  userProfiles: UserProfile;
  users: AppUser;
  mealPlans: MealPlan;
  households: Household;
  weeks: ShoppingWeek;
  meals: Meal;
  shoppingItems: ShoppingItem;
};

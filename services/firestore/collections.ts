export const FIRESTORE_COLLECTIONS = {
  userProfiles: "userProfiles",
  users: "users",
  mealPlans: "mealPlans",
  households: "households",
  weeks: "weeks",
  meals: "meals",
  shoppingItems: "shoppingItems",
} as const;

export type FirestoreCollection =
  (typeof FIRESTORE_COLLECTIONS)[keyof typeof FIRESTORE_COLLECTIONS];

export const firestorePaths = {
  userProfiles: () => FIRESTORE_COLLECTIONS.userProfiles,
  userProfile: (userId: string) =>
    `${FIRESTORE_COLLECTIONS.userProfiles}/${userId}`,
  users: () => FIRESTORE_COLLECTIONS.users,
  user: (userId: string) => `${FIRESTORE_COLLECTIONS.users}/${userId}`,
  mealPlans: () => FIRESTORE_COLLECTIONS.mealPlans,
  mealPlan: (mealPlanId: string) =>
    `${FIRESTORE_COLLECTIONS.mealPlans}/${mealPlanId}`,
  mealPlanMeals: (mealPlanId: string) =>
    `${firestorePaths.mealPlan(mealPlanId)}/${FIRESTORE_COLLECTIONS.meals}`,
  mealPlanMeal: (mealPlanId: string, mealId: string) =>
    `${firestorePaths.mealPlanMeals(mealPlanId)}/${mealId}`,
  mealPlanShoppingItems: (mealPlanId: string) =>
    `${firestorePaths.mealPlan(mealPlanId)}/${FIRESTORE_COLLECTIONS.shoppingItems}`,
  mealPlanShoppingItem: (mealPlanId: string, itemId: string) =>
    `${firestorePaths.mealPlanShoppingItems(mealPlanId)}/${itemId}`,
  households: () => FIRESTORE_COLLECTIONS.households,
  household: (householdId: string) =>
    `${FIRESTORE_COLLECTIONS.households}/${householdId}`,
  householdWeeks: (householdId: string) =>
    `${FIRESTORE_COLLECTIONS.households}/${householdId}/${FIRESTORE_COLLECTIONS.weeks}`,
  householdWeek: (householdId: string, weekId: string) =>
    `${FIRESTORE_COLLECTIONS.households}/${householdId}/${FIRESTORE_COLLECTIONS.weeks}/${weekId}`,
  weekMeals: (householdId: string, weekId: string) =>
    `${firestorePaths.householdWeek(householdId, weekId)}/${FIRESTORE_COLLECTIONS.meals}`,
  weekShoppingItems: (householdId: string, weekId: string) =>
    `${firestorePaths.householdWeek(householdId, weekId)}/${FIRESTORE_COLLECTIONS.shoppingItems}`,
} as const;

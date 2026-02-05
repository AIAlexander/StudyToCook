/*
 * @Author: wangshuhao
 * @Date: 2026-01-28 10:44:23
 */
export interface Dish {
  id: string;
  name: string;
  image: string;
  description?: string;
  steps: string[];
  tags?: string[];
  calories?: number;
  cookingTime?: number; // in minutes
}

export interface User {
  id: string;
  email: string;
  name?: string;
  dishPoints: number;
}

export interface PricingPlan {
  id: string;
  name: string;
  price: number;
  points: number;
  description?: string;
}

export type MealType = 'breakfast' | 'lunch' | 'dinner';

export interface RecommendationRequest {
  mealType: MealType;
  preferences?: string;
}

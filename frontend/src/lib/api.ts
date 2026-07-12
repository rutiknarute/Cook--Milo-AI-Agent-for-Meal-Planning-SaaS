const API_BASE = '/api'

export interface User {
  _id: string
  username: string
  preferences: string[]
}

export interface Meal {
  mealId: number
  name: string
  diets: string[]
  image: string
  day?: string
}

export interface MealPlan {
  _id: string
  user_id: string
  week: number
  meals: Meal[]
}

export interface SpoonacularResult {
  id: number
  title: string
  image: string
}

class ApiError extends Error {}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new ApiError(body.message ?? body.error ?? `Request failed (${res.status})`)
  }

  return res.json()
}

export const api = {
  register(username: string, password: string, preferences: string[] = []) {
    return request<User>('/users/register', {
      method: 'POST',
      body: JSON.stringify({ username, password, preferences }),
    })
  },

  login(username: string, password: string) {
    return request<{ message: string; userId: string }>('/users/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    })
  },

  getUser(id: string) {
    return request<User>(`/users/${id}`)
  },

  updatePreferences(id: string, preferences: string[]) {
    return request<User>(`/users/${id}/preferences`, {
      method: 'PUT',
      body: JSON.stringify({ preferences }),
    })
  },

  getMealPlans(userId: string) {
    return request<MealPlan[]>(`/mealplans/${userId}`)
  },

  addMeal(params: { userId: string; week: number; meal: Meal; mealplanId?: string }) {
    return request<MealPlan>('/mealplans', {
      method: 'POST',
      body: JSON.stringify(params),
    })
  },

  removeMeal(mealplanId: string, mealId: number) {
    return request<MealPlan>(`/mealplans/${mealplanId}/meals/${mealId}`, {
      method: 'DELETE',
    })
  },

  searchMeals(userId: string, query: string) {
    return request<SpoonacularResult[]>(`/meals/search?query=${encodeURIComponent(query)}`, {
      headers: { user_id: String(userId) },
    })
  },
}

export { ApiError }

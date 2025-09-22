import { DEFAULT_CATEGORIES } from '@/types/todo';

/**
 * Keyword mappings for categorizing todos.
 * Each category has an array of keywords that are associated with it.
 * The algorithm uses these keywords to suggest a category for a todo.
 */
export const CATEGORY_KEYWORDS: Record<string, string[]> = {
  Work: [
    'meeting', 'project', 'client', 'report', 'email', 'presentation', 
    'deadline', 'boss', 'colleague', 'office', 'call', 'conference',
    'proposal', 'document', 'review', 'business', 'interview'
  ],
  Personal: [
    'friend', 'family', 'hobby', 'call', 'birthday', 'gift', 'party',
    'visit', 'dinner', 'lunch', 'movie', 'vacation', 'trip', 'social',
    'date', 'relationship', 'personal'
  ],
  Health: [
    'doctor', 'gym', 'workout', 'medicine', 'appointment', 'exercise',
    'fitness', 'diet', 'nutrition', 'therapy', 'meditation', 'yoga',
    'run', 'jog', 'walk', 'health', 'dental', 'checkup'
  ],
  Shopping: [
    'buy', 'purchase', 'shop', 'store', 'mall', 'grocery', 'order',
    'online', 'amazon', 'item', 'product', 'price', 'discount', 'sale',
    'shopping', 'market', 'supermarket'
  ],
  Finance: [
    'bank', 'money', 'pay', 'bill', 'budget', 'tax', 'invest', 'expense',
    'income', 'financial', 'insurance', 'loan', 'mortgage', 'credit',
    'debit', 'finance', 'account', 'payment', 'monthly budget', 'review budget'
  ],
  Education: [
    'study', 'learn', 'class', 'course', 'book', 'read', 'school',
    'college', 'university', 'homework', 'assignment', 'exam', 'test',
    'lecture', 'education', 'research', 'paper', 'essay'
  ],
  Home: [
    'clean', 'laundry', 'cook', 'repair', 'fix', 'home', 'house', 'apartment',
    'garden', 'plant', 'furniture', 'decorate', 'maintenance', 'kitchen',
    'bathroom', 'bedroom', 'living room', 'garage'
  ]
};

/**
 * Suggests a category for a todo based on its text content.
 * 
 * The algorithm works by:
 * 1. Analyzing the todo text for keywords associated with each category
 * 2. Calculating a score for each category based on keyword matches
 * 3. Returning the category with the highest score, or 'Other' if no matches
 * 
 * @param text - The text content of the todo
 * @returns The suggested category name
 */
export function suggestCategory(text: string): string {
  if (!text) {
    return 'Other';
  }

  const lowerText = text.toLowerCase();
  const scores = Object.entries(CATEGORY_KEYWORDS).map(([category, keywords]) => {
    const score = keywords.reduce((total, keyword) => {
      // Check if the keyword is in the text (case insensitive)
      if (lowerText.includes(keyword.toLowerCase())) {
        // Give more weight to longer keywords (more specific)
        const keywordWeight = Math.max(1, keyword.length / 3);
        return total + keywordWeight;
      }
      return total;
    }, 0);
    
    return { category, score };
  });
  
  // Find the category with the highest score
  const highestScore = scores.reduce(
    (highest, current) => current.score > highest.score ? current : highest,
    { category: 'Other', score: 0 }
  );
  
  // Return 'Other' if no category had a score above 0
  return highestScore.score > 0 ? highestScore.category : 'Other';
}

/**
 * Learns from user corrections to improve category suggestions.
 * 
 * This function stores user corrections in localStorage and can be used
 * to adjust the categorization algorithm over time.
 * 
 * @param text - The text content of the todo
 * @param suggestedCategory - The category that was suggested by the algorithm
 * @param actualCategory - The category that the user selected
 */
export function learnFromCorrection(
  text: string,
  suggestedCategory: string,
  actualCategory: string
): void {
  if (!text || suggestedCategory === actualCategory) {
    return; // No learning needed
  }

  try {
    // Get existing corrections from localStorage
    const storedCorrections = localStorage.getItem('categoryCorrections');
    const corrections = storedCorrections ? JSON.parse(storedCorrections) : [];
    
    // Add the new correction
    corrections.push({
      text,
      suggestedCategory,
      actualCategory,
      timestamp: new Date().toISOString()
    });
    
    // Store back in localStorage (keep only the last 100 corrections)
    localStorage.setItem(
      'categoryCorrections',
      JSON.stringify(corrections.slice(-100))
    );
  } catch (error) {
    console.error('Failed to store category correction:', error);
  }
}

/**
 * Gets a list of all available categories.
 * 
 * @returns Array of category names
 */
export function getAllCategories(): string[] {
  return [...DEFAULT_CATEGORIES];
}

/**
 * Checks if a given string is a valid category.
 * 
 * @param category - The category name to check
 * @returns True if the category is valid, false otherwise
 */
export function isValidCategory(category: string): boolean {
  return DEFAULT_CATEGORIES.includes(category);
}

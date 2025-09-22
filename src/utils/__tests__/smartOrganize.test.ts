import { suggestCategory, isValidCategory, getAllCategories } from '../smartOrganize';

describe('suggestCategory', () => {
  test('should return "Work" for work-related tasks', () => {
    expect(suggestCategory('Schedule team meeting for project review')).toBe('Work');
    expect(suggestCategory('Send email to client about proposal')).toBe('Work');
    expect(suggestCategory('Prepare presentation for tomorrow')).toBe('Work');
  });

  test('should return "Personal" for personal tasks', () => {
    expect(suggestCategory('Call mom for her birthday')).toBe('Personal');
    expect(suggestCategory('Plan dinner with friends on Friday')).toBe('Personal');
    expect(suggestCategory('Buy a gift for family gathering')).toBe('Personal');
  });

  test('should return "Health" for health-related tasks', () => {
    expect(suggestCategory('Schedule doctor appointment')).toBe('Health');
    expect(suggestCategory('Go to the gym for workout')).toBe('Health');
    expect(suggestCategory('Take medicine at 8pm')).toBe('Health');
  });

  test('should return "Shopping" for shopping tasks', () => {
    expect(suggestCategory('Buy groceries from the supermarket')).toBe('Shopping');
    expect(suggestCategory('Order new headphones online')).toBe('Shopping');
    expect(suggestCategory('Check Amazon for discounts')).toBe('Shopping');
  });

  test('should return "Finance" for financial tasks', () => {
    expect(suggestCategory('Pay electricity bill')).toBe('Finance');
    expect(suggestCategory('Check bank account balance')).toBe('Finance');
    expect(suggestCategory('Review monthly budget')).toBe('Finance');
  });

  test('should return "Education" for learning tasks', () => {
    expect(suggestCategory('Study for the exam')).toBe('Education');
    expect(suggestCategory('Complete homework assignment')).toBe('Education');
    expect(suggestCategory('Read chapter 5 of the textbook')).toBe('Education');
  });

  test('should return "Home" for home-related tasks', () => {
    expect(suggestCategory('Clean the kitchen')).toBe('Home');
    expect(suggestCategory('Fix the leaking faucet in bathroom')).toBe('Home');
    expect(suggestCategory('Do laundry')).toBe('Home');
  });

  test('should return "Other" for tasks with no clear category', () => {
    expect(suggestCategory('Something random')).toBe('Other');
    expect(suggestCategory('XYZ')).toBe('Other');
    expect(suggestCategory('')).toBe('Other');
  });

  test('should handle case insensitivity', () => {
    expect(suggestCategory('EMAIL the report')).toBe('Work');
    expect(suggestCategory('schedule DOCTOR appointment')).toBe('Health');
  });

  test('should handle tasks with multiple category keywords', () => {
    // This contains both work and finance keywords, but should pick the one with higher score
    const result = suggestCategory('Pay for the office supplies and email the receipt');
    // The actual result depends on the scoring algorithm, but it should be either 'Work' or 'Finance'
    expect(['Work', 'Finance']).toContain(result);
  });
});

describe('isValidCategory', () => {
  test('should return true for valid categories', () => {
    expect(isValidCategory('Work')).toBe(true);
    expect(isValidCategory('Personal')).toBe(true);
    expect(isValidCategory('Health')).toBe(true);
    expect(isValidCategory('Shopping')).toBe(true);
    expect(isValidCategory('Finance')).toBe(true);
    expect(isValidCategory('Education')).toBe(true);
    expect(isValidCategory('Home')).toBe(true);
    expect(isValidCategory('Other')).toBe(true);
  });

  test('should return false for invalid categories', () => {
    expect(isValidCategory('NotACategory')).toBe(false);
    expect(isValidCategory('')).toBe(false);
  });
});

describe('getAllCategories', () => {
  test('should return all default categories', () => {
    const categories = getAllCategories();
    expect(categories).toContain('Work');
    expect(categories).toContain('Personal');
    expect(categories).toContain('Health');
    expect(categories).toContain('Shopping');
    expect(categories).toContain('Finance');
    expect(categories).toContain('Education');
    expect(categories).toContain('Home');
    expect(categories).toContain('Other');
    expect(categories.length).toBe(8); // Assuming 8 default categories
  });
});

import { Company, ParsedExpense } from '../types';
import { ALL_CATEGORIES } from '../constants';
import { parseVoiceInput as parseWithAI } from './geminiService';

/**
 * Parses the input text based on the specific rules requested:
 * 1. Split by commas.
 * 2. Part 1 -> Company
 * 3. Part 2 -> Category
 * 4. Part 3 -> Subcategory
 * 5. Last number found -> Amount
 */
export const parseExpenseCommand = async (text: string): Promise<ParsedExpense> => {
  const cleanText = text.trim();
  if (!cleanText) return {};

  // If text contains commas, we use the strict rule engine requested
  if (cleanText.includes(',')) {
    return parseWithStrictRules(cleanText);
  }

  // Fallback: If no commas, try AI if available, or loose parsing
  if (process.env.API_KEY) {
    try {
      const aiResult = await parseWithAI(cleanText);
      if (aiResult) return aiResult;
    } catch (e) {
      console.warn("AI Parsing failed, falling back to basic rules");
    }
  }

  // Fallback to strict rules treating the whole string as one part (likely just amount will work)
  return parseWithStrictRules(cleanText, false);
};

const parseWithStrictRules = (text: string, strictCommas: boolean = true): ParsedExpense => {
  const result: ParsedExpense = {};

  // 1. Extract Amount: Find the LAST number in the text
  // Matches "25", "25.50", "25,50" inside text like "25 euros"
  const numberPattern = /\d+([.,]\d{1,2})?/g;
  const matches = text.match(numberPattern);
  
  if (matches && matches.length > 0) {
    const lastNumStr = matches[matches.length - 1].replace(',', '.');
    const parsedAmount = parseFloat(lastNumStr);
    if (!isNaN(parsedAmount)) {
      result.amount = parsedAmount;
    }
  }

  // 2. Split structure by commas
  // If strictCommas is false (fallback), we treat the whole text as potentially the description/activity
  const parts = strictCommas ? text.split(',').map(p => p.trim()) : [];

  if (parts.length > 0) {
    // Part 1: Company
    const p1 = parts[0].toLowerCase();
    if (p1.includes('maestro')) result.company = Company.MAESTROS;
    else if (p1.includes('petit')) result.company = Company.PETIT_LAB;
    else if (p1.includes('personal') || p1.includes('casa') || p1.includes('yo')) result.company = Company.PERSONAL;
  }

  if (parts.length > 1) {
    // Part 2: Category (Line)
    // We try to match it against available categories for the detected company
    result.category = findBestCategoryMatch(parts[1], result.company);
  }

  if (parts.length > 2) {
    // Part 3: Subcategory / Activity
    // We take this text literally
    result.subcategory = parts[2];
  }

  return result;
};

// Helper to match input string to the closest category in the list
const findBestCategoryMatch = (input: string, company?: Company): string => {
  const inputLower = input.toLowerCase();
  
  // If company is known, search only its categories. Otherwise search all.
  let candidates: string[] = [];
  if (company) {
    candidates = ALL_CATEGORIES[company] || [];
  } else {
    Object.values(ALL_CATEGORIES).forEach(cats => candidates.push(...cats));
  }

  // 1. Exact match (case insensitive)
  const exact = candidates.find(c => c.toLowerCase() === inputLower);
  if (exact) return exact;

  // 2. Partial match (if input is part of category name)
  const partial = candidates.find(c => c.toLowerCase().includes(inputLower));
  if (partial) return partial;

  // 3. Return original input if no match found (user will correct it manually)
  return input.charAt(0).toUpperCase() + input.slice(1);
};
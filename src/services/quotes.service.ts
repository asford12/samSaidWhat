import { Quote } from '../lib/types';

const STORAGE_KEY = 'quotes';

export class QuotesService {
  private quotes: Quote[] = [];

  constructor() {
    this.loadQuotes();
  }

  private loadQuotes(): void {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      this.quotes = JSON.parse(stored);
    }
  }

  private saveQuotes(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.quotes));
  }

  getAllQuotes(): Quote[] {
    return [...this.quotes];
  }

  getFavoriteQuotes(): Quote[] {
    return this.quotes.filter(q => q.isFavorite);
  }

  getQuotesByCategory(category: string): Quote[] {
    return this.quotes.filter(q => q.category === category);
  }

  addQuote(text: string, author: string, category?: string): Quote {
    const quote: Quote = {
      id: Date.now().toString(),
      text,
      author,
      category,
      isFavorite: false,
      createdAt: new Date().toISOString(),
    };
    this.quotes.push(quote);
    this.saveQuotes();
    return quote;
  }

  toggleFavorite(id: string): void {
    const quote = this.quotes.find(q => q.id === id);
    if (quote) {
      quote.isFavorite = !quote.isFavorite;
      this.saveQuotes();
    }
  }

  deleteQuote(id: string): void {
    this.quotes = this.quotes.filter(q => q.id !== id);
    this.saveQuotes();
  }

  getCategories(): string[] {
    const categories = new Set<string>();
    this.quotes.forEach(q => {
      if (q.category) categories.add(q.category);
    });
    return Array.from(categories);
  }
}

export const quotesService = new QuotesService();

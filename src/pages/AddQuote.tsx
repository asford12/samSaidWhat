import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { quotesService } from '../services/quotes.service';

export function AddQuote() {
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    quotesService.addQuote(text, author, category || undefined);
    navigate('/quotes');
  };

  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-r from-orange-500 to-pink-500 shadow-lg">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div>
            <h1 className="text-xl sm:text-3xl font-bold text-white mb-1">Add New Quote</h1>
            <p className="text-orange-100 text-sm">Capture wisdom and inspiration</p>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <form onSubmit={handleSubmit} className="bg-white/80 backdrop-blur rounded-3xl shadow-xl p-6 sm:p-8 space-y-6 border-2 border-orange-100">
          <div>
            <label htmlFor="text" className="block text-sm font-semibold text-gray-700 mb-2">
              Quote Text
            </label>
            <textarea
              id="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              required
              rows={4}
              className="w-full px-4 py-3 border-2 border-orange-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition resize-none"
              placeholder="Enter the quote..."
            />
          </div>

          <div>
            <label htmlFor="author" className="block text-sm font-semibold text-gray-700 mb-2">
              Author
            </label>
            <input
              id="author"
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              required
              className="w-full px-4 py-3 border-2 border-orange-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition"
              placeholder="Who said this?"
            />
          </div>

          <div>
            <label htmlFor="category" className="block text-sm font-semibold text-gray-700 mb-2">
              Category (optional)
            </label>
            <input
              id="category"
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-3 border-2 border-orange-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition"
              placeholder="e.g., Motivation, Wisdom, Humor"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => navigate('/quotes')}
              className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-500 to-pink-500 text-white rounded-xl font-bold hover:scale-105 transition transform shadow-lg"
            >
              Add Quote
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

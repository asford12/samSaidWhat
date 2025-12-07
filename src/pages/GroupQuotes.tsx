import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { groupsService } from '../services/groups.service';
import { GroupQuote } from '../lib/types';

export function GroupQuotes() {
  const { groupId } = useParams<{ groupId: string }>();
  const navigate = useNavigate();
  const [quotes, setQuotes] = useState<GroupQuote[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newQuoteText, setNewQuoteText] = useState('');
  const [newQuoteAuthor, setNewQuoteAuthor] = useState('');
  const [newQuoteCategory, setNewQuoteCategory] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (groupId) {
      loadQuotes();
    }
  }, [groupId]);

  const loadQuotes = async () => {
    if (!groupId) return;
    try {
      const data = await groupsService.getGroupQuotes(groupId);
      setQuotes(data);
    } catch (error) {
      console.error('Error loading quotes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupId) return;
    setAdding(true);
    try {
      await groupsService.addQuoteToGroup(
        groupId,
        newQuoteText,
        newQuoteAuthor,
        newQuoteCategory || undefined
      );
      setNewQuoteText('');
      setNewQuoteAuthor('');
      setNewQuoteCategory('');
      setShowAddModal(false);
      loadQuotes();
    } catch (error) {
      console.error('Error adding quote:', error);
      alert('Failed to add quote');
    } finally {
      setAdding(false);
    }
  };

  const handleDeleteQuote = async (id: string) => {
    if (!confirm('Are you sure you want to delete this quote?')) return;
    try {
      await groupsService.deleteGroupQuote(id);
      loadQuotes();
    } catch (error) {
      console.error('Error deleting quote:', error);
      alert('Failed to delete quote');
    }
  };

  const handleShare = (quote: GroupQuote) => {
    const text = `"${quote.text}" - ${quote.author}`;
    if (navigator.share) {
      navigator.share({ text });
    } else {
      navigator.clipboard.writeText(text);
      alert('Quote copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 sm:gap-4">
              <button
                onClick={() => navigate('/groups')}
                className="text-gray-600 hover:text-gray-900 active:text-black transition"
              >
                ← Back
              </button>
              <h1 className="text-lg sm:text-2xl font-bold text-gray-900">Group Quotes</h1>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="w-full sm:w-auto bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 active:bg-blue-800 transition"
            >
              Add Quote
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {quotes.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg mb-4">No quotes in this group yet</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Add your first quote
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {quotes.map(quote => (
              <div
                key={quote.id}
                className="bg-white rounded-xl shadow-sm hover:shadow-md transition p-5 sm:p-6"
              >
                {quote.category && (
                  <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full mb-4">
                    {quote.category}
                  </span>
                )}

                <blockquote className="text-gray-800 text-base sm:text-lg mb-3 leading-relaxed">
                  "{quote.text}"
                </blockquote>
                <p className="text-gray-600 font-medium mb-4 text-sm sm:text-base">— {quote.author}</p>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleShare(quote)}
                    className="flex-1 px-3 py-2.5 sm:py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 active:bg-gray-300 transition text-sm font-medium"
                  >
                    Share
                  </button>
                  <button
                    onClick={() => handleDeleteQuote(quote.id)}
                    className="flex-1 px-3 py-2.5 sm:py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 active:bg-red-200 transition text-sm font-medium"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Add Quote to Group</h2>
            <form onSubmit={handleAddQuote} className="space-y-6">
              <div>
                <label htmlFor="quoteText" className="block text-sm font-medium text-gray-700 mb-2">
                  Quote Text
                </label>
                <textarea
                  id="quoteText"
                  value={newQuoteText}
                  onChange={(e) => setNewQuoteText(e.target.value)}
                  required
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition resize-none"
                  placeholder="Enter the quote..."
                />
              </div>

              <div>
                <label htmlFor="quoteAuthor" className="block text-sm font-medium text-gray-700 mb-2">
                  Author
                </label>
                <input
                  id="quoteAuthor"
                  type="text"
                  value={newQuoteAuthor}
                  onChange={(e) => setNewQuoteAuthor(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  placeholder="Who said this?"
                />
              </div>

              <div>
                <label htmlFor="quoteCategory" className="block text-sm font-medium text-gray-700 mb-2">
                  Category (optional)
                </label>
                <input
                  id="quoteCategory"
                  type="text"
                  value={newQuoteCategory}
                  onChange={(e) => setNewQuoteCategory(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  placeholder="e.g., Motivation, Wisdom"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setNewQuoteText('');
                    setNewQuoteAuthor('');
                    setNewQuoteCategory('');
                  }}
                  className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 active:bg-gray-300 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adding}
                  className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 active:bg-blue-800 transition disabled:opacity-50"
                >
                  {adding ? 'Adding...' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

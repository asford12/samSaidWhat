import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { quotesService } from '../services/quotes.service';
import { groupsService } from '../services/groups.service';
import { Quote, Group } from '../lib/types';

export function Quotes() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [filter, setFilter] = useState<'all' | 'favorites'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [categories, setCategories] = useState<string[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);
  const [selectedGroups, setSelectedGroups] = useState<Set<string>>(new Set());
  const [sharing, setSharing] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDescription, setNewGroupDescription] = useState('');
  const [creatingGroup, setCreatingGroup] = useState(false);
  const [selectedContacts, setSelectedContacts] = useState<Set<string>>(new Set());
  const [deviceContacts, setDeviceContacts] = useState<Array<{name: string; email: string}>>([]);
  const [showDeviceContacts, setShowDeviceContacts] = useState(false);

  useEffect(() => {
    loadQuotes();
    loadGroups();
    setCategories(quotesService.getCategories());
  }, []);

  const loadGroups = async () => {
    try {
      const data = await groupsService.getGroups();
      setGroups(data);
    } catch (error) {
      console.error('Error loading groups:', error);
    }
  };

  const handlePickContacts = async () => {
    try {
      if ('contacts' in navigator && 'ContactsManager' in window) {
        const props = ['name', 'email'];
        const opts = { multiple: true };
        const contacts = await (navigator as any).contacts.select(props, opts);

        const contactsWithEmail = contacts
          .filter((c: any) => c.email && c.email.length > 0)
          .map((c: any) => ({
            name: c.name?.[0] || 'Unknown',
            email: c.email[0]
          }));

        setDeviceContacts(contactsWithEmail);
        setShowDeviceContacts(true);
      } else {
        alert('Contact picker is not supported on this device. Please enter email addresses manually.');
      }
    } catch (error) {
      console.error('Error picking contacts:', error);
      if ((error as Error).name !== 'AbortError') {
        alert('Unable to access contacts. Please enter email addresses manually.');
      }
    }
  };

  const toggleContactSelection = (email: string) => {
    const newSelected = new Set(selectedContacts);
    if (newSelected.has(email)) {
      newSelected.delete(email);
    } else {
      newSelected.add(email);
    }
    setSelectedContacts(newSelected);
  };

  const loadQuotes = () => {
    setQuotes(quotesService.getAllQuotes());
  };

  const filteredQuotes = quotes.filter(q => {
    if (filter === 'favorites' && !q.isFavorite) return false;
    if (selectedCategory && q.category !== selectedCategory) return false;
    return true;
  });

  const handleToggleFavorite = (id: string) => {
    quotesService.toggleFavorite(id);
    loadQuotes();
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this quote?')) {
      quotesService.deleteQuote(id);
      loadQuotes();
      setCategories(quotesService.getCategories());
    }
  };

  const handleShare = (quote: Quote) => {
    const text = `"${quote.text}" - ${quote.author}`;
    const smsBody = encodeURIComponent(text);
    window.location.href = `sms:?body=${smsBody}`;
  };

  const handleShareToGroups = (quote: Quote) => {
    setSelectedQuote(quote);
    setSelectedGroups(new Set());
    setShowShareModal(true);
  };

  const toggleGroupSelection = (groupId: string) => {
    const newSelection = new Set(selectedGroups);
    if (newSelection.has(groupId)) {
      newSelection.delete(groupId);
    } else {
      newSelection.add(groupId);
    }
    setSelectedGroups(newSelection);
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingGroup(true);
    try {
      const memberEmails = Array.from(selectedContacts);
      await groupsService.createGroup(newGroupName, newGroupDescription || undefined, memberEmails);
      setNewGroupName('');
      setNewGroupDescription('');
      setSelectedContacts(new Set());
      setShowCreateGroup(false);
      await loadGroups();
    } catch (error) {
      console.error('Error creating group:', error);
      alert('Failed to create group');
    } finally {
      setCreatingGroup(false);
    }
  };

  const handleConfirmShare = async () => {
    if (!selectedQuote || selectedGroups.size === 0) return;

    setSharing(true);
    try {
      const promises = Array.from(selectedGroups).map(groupId =>
        groupsService.addQuoteToGroup(
          groupId,
          selectedQuote.text,
          selectedQuote.author,
          selectedQuote.category
        )
      );
      await Promise.all(promises);
      setShowShareModal(false);
      setSelectedQuote(null);
      setSelectedGroups(new Set());
      alert(`Quote shared to ${selectedGroups.size} group(s) successfully!`);
    } catch (error) {
      console.error('Error sharing quote:', error);
      alert('Failed to share quote to some groups');
    } finally {
      setSharing(false);
    }
  };

  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-r from-orange-500 to-pink-500 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-3xl font-bold text-white mb-1">My Quotes</h1>
              <p className="text-orange-100 text-sm">Your personal collection of wisdom</p>
            </div>
            <Link
              to="/quotes/add"
              className="w-full sm:w-auto text-center bg-white text-orange-600 px-5 py-2.5 rounded-xl font-bold hover:scale-105 active:scale-95 transition transform shadow-lg"
            >
              ✨ Add Quote
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 mb-6">
          <button
            onClick={() => setFilter('all')}
            className={`px-5 py-2.5 rounded-xl font-semibold transition transform hover:scale-105 ${
              filter === 'all'
                ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white shadow-lg'
                : 'bg-white/80 backdrop-blur text-gray-700 hover:bg-white shadow'
            }`}
          >
            📚 All Quotes
          </button>
          <button
            onClick={() => setFilter('favorites')}
            className={`px-5 py-2.5 rounded-xl font-semibold transition transform hover:scale-105 ${
              filter === 'favorites'
                ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white shadow-lg'
                : 'bg-white/80 backdrop-blur text-gray-700 hover:bg-white shadow'
            }`}
          >
            ⭐ Favorites
          </button>

          {categories.length > 0 && (
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-5 py-2.5 rounded-xl bg-white/80 backdrop-blur border-2 border-orange-200 text-gray-700 font-semibold focus:ring-2 focus:ring-pink-500 outline-none shadow"
            >
              <option value="">🏷️ All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          )}
        </div>

        {filteredQuotes.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4 animate-float">💭</div>
            <p className="text-gray-600 text-lg mb-4 font-semibold">No quotes found</p>
            <Link
              to="/quotes/add"
              className="inline-block bg-gradient-to-r from-orange-500 to-pink-500 text-white px-6 py-3 rounded-xl font-bold hover:scale-105 transition transform shadow-lg"
            >
              Add your first quote
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredQuotes.map(quote => (
              <div
                key={quote.id}
                className="bg-white/80 backdrop-blur rounded-2xl shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 p-6 border-2 border-orange-100"
              >
                <div className="flex justify-between items-start mb-4">
                  <button
                    onClick={() => handleToggleFavorite(quote.id)}
                    className="text-3xl transition hover:scale-125 active:scale-95"
                  >
                    {quote.isFavorite ? '⭐' : '☆'}
                  </button>
                  {quote.category && (
                    <span className="px-3 py-1 bg-gradient-to-r from-orange-100 to-pink-100 text-orange-700 text-xs font-bold rounded-full border border-orange-200">
                      {quote.category}
                    </span>
                  )}
                </div>

                <blockquote className="text-gray-800 text-base sm:text-lg mb-3 leading-relaxed font-semibold">
                  "{quote.text}"
                </blockquote>
                <p className="text-gray-600 font-semibold mb-4 text-sm sm:text-base">— {quote.author}</p>

                <div className="flex flex-col gap-2">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleShare(quote)}
                      className="flex-1 px-3 py-2.5 sm:py-2 bg-gradient-to-r from-orange-100 to-pink-100 text-orange-700 rounded-xl hover:from-orange-200 hover:to-pink-200 active:scale-95 transition transform text-sm font-bold"
                    >
                      📤 Share
                    </button>
                    <button
                      onClick={() => handleDelete(quote.id)}
                      className="flex-1 px-3 py-2.5 sm:py-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 active:scale-95 transition transform text-sm font-bold border-2 border-red-100"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                  <button
                    onClick={() => handleShareToGroups(quote)}
                    className="w-full px-3 py-2.5 sm:py-2 bg-gradient-to-r from-purple-100 to-indigo-100 text-purple-700 rounded-xl hover:from-purple-200 hover:to-indigo-200 active:scale-95 transition transform text-sm font-bold"
                  >
                    👥 Share to Groups
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showShareModal && selectedQuote && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 max-h-[80vh] overflow-y-auto border-2 border-orange-100">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-pink-600 bg-clip-text text-transparent mb-4">👥 Share to Groups</h2>

            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <blockquote className="text-gray-800 mb-2">
                "{selectedQuote.text}"
              </blockquote>
              <p className="text-gray-600 text-sm">— {selectedQuote.author}</p>
            </div>

            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-semibold text-gray-700">
                  Select groups to share this quote:
                </p>
                <button
                  onClick={() => setShowCreateGroup(true)}
                  className="text-sm font-bold text-orange-600 hover:text-pink-600 transition"
                >
                  + New Group
                </button>
              </div>
              {groups.length === 0 ? (
                <div className="text-center py-6 bg-gradient-to-r from-orange-50 to-pink-50 rounded-xl border-2 border-dashed border-orange-200">
                  <p className="text-gray-600 text-sm mb-3 font-semibold">No groups available</p>
                  <button
                    onClick={() => setShowCreateGroup(true)}
                    className="text-orange-600 hover:text-pink-600 font-bold text-sm"
                  >
                    Create your first group
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {groups.map(group => (
                    <label
                      key={group.id}
                      className="flex items-center gap-3 p-3 bg-gradient-to-r from-orange-50 to-pink-50 rounded-xl hover:from-orange-100 hover:to-pink-100 cursor-pointer transition border border-orange-100"
                    >
                      <input
                        type="checkbox"
                        checked={selectedGroups.has(group.id)}
                        onChange={() => toggleGroupSelection(group.id)}
                        className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-2 focus:ring-orange-500"
                      />
                      <div className="flex-1">
                        <div className="font-bold text-gray-900">{group.name}</div>
                        {group.description && (
                          <div className="text-xs text-gray-600">{group.description}</div>
                        )}
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => {
                  setShowShareModal(false);
                  setSelectedQuote(null);
                  setSelectedGroups(new Set());
                }}
                className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmShare}
                disabled={sharing || selectedGroups.size === 0}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-500 to-pink-500 text-white rounded-xl font-bold hover:scale-105 transition transform disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
              >
                {sharing ? 'Sharing...' : `Share to ${selectedGroups.size} group(s)`}
              </button>
            </div>
          </div>
        </div>
      )}

      {showCreateGroup && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 border-2 border-orange-100">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-pink-600 bg-clip-text text-transparent mb-6">✨ Create New Group</h2>
            <form onSubmit={handleCreateGroup} className="space-y-6">
              <div>
                <label htmlFor="groupName" className="block text-sm font-semibold text-gray-700 mb-2">
                  Group Name
                </label>
                <input
                  id="groupName"
                  type="text"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  required
                  className="w-full px-4 py-3 border-2 border-orange-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition"
                  placeholder="e.g., Family, Work, Friends"
                />
              </div>

              <div>
                <label htmlFor="groupDescription" className="block text-sm font-semibold text-gray-700 mb-2">
                  Description (optional)
                </label>
                <textarea
                  id="groupDescription"
                  value={newGroupDescription}
                  onChange={(e) => setNewGroupDescription(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 border-2 border-orange-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition resize-none"
                  placeholder="What is this group for?"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Add Members (optional)
                </label>
                <button
                  type="button"
                  onClick={handlePickContacts}
                  className="w-full px-4 py-3 bg-gradient-to-r from-orange-500 to-pink-500 text-white rounded-xl font-bold hover:scale-105 transition transform shadow-lg mb-3"
                >
                  📱 Pick from Phone Contacts
                </button>
                {selectedContacts.size > 0 && (
                  <div className="mb-3">
                    <p className="text-xs font-semibold text-gray-700 mb-2">
                      Selected Members ({selectedContacts.size}):
                    </p>
                    <div className="space-y-1 max-h-32 overflow-y-auto">
                      {Array.from(selectedContacts).map(email => (
                        <div
                          key={email}
                          className="flex items-center justify-between p-2 bg-gradient-to-r from-orange-50 to-pink-50 rounded-lg text-xs"
                        >
                          <span className="font-semibold text-gray-900 truncate">{email}</span>
                          <button
                            type="button"
                            onClick={() => toggleContactSelection(email)}
                            className="text-red-600 hover:text-red-800 font-bold ml-2"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateGroup(false);
                    setNewGroupName('');
                    setNewGroupDescription('');
                    setSelectedContacts(new Set());
                  }}
                  className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingGroup}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-500 to-pink-500 text-white rounded-xl font-bold hover:scale-105 transition transform disabled:opacity-50 shadow-lg"
                >
                  {creatingGroup ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDeviceContacts && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 border-2 border-orange-100 max-h-[80vh] overflow-y-auto">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-pink-600 bg-clip-text text-transparent mb-4">📱 Select Contacts</h2>
            <p className="text-sm text-gray-600 mb-6">Choose contacts to add as group members</p>

            {deviceContacts.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No contacts with email addresses found</p>
            ) : (
              <div className="space-y-2 mb-6">
                {deviceContacts.map((contact, index) => (
                  <label
                    key={index}
                    className="flex items-center gap-3 p-3 bg-gradient-to-r from-orange-50 to-pink-50 rounded-xl hover:from-orange-100 hover:to-pink-100 cursor-pointer transition border border-orange-100"
                  >
                    <input
                      type="checkbox"
                      checked={selectedContacts.has(contact.email)}
                      onChange={() => toggleContactSelection(contact.email)}
                      className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-2 focus:ring-orange-500"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-gray-900">{contact.name}</div>
                      <div className="text-xs text-gray-600 truncate">{contact.email}</div>
                    </div>
                  </label>
                ))}
              </div>
            )}

            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => {
                  setShowDeviceContacts(false);
                  setDeviceContacts([]);
                }}
                className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDeviceContacts(false);
                  setDeviceContacts([]);
                }}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-500 to-pink-500 text-white rounded-xl font-bold hover:scale-105 transition transform shadow-lg"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

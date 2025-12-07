import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { groupsService } from '../services/groups.service';
import { Group } from '../lib/types';

export function Groups() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDescription, setNewGroupDescription] = useState('');
  const [creating, setCreating] = useState(false);
  const [selectedContacts, setSelectedContacts] = useState<Set<string>>(new Set());
  const [deviceContacts, setDeviceContacts] = useState<Array<{name: string; email: string}>>([]);
  const [showDeviceContacts, setShowDeviceContacts] = useState(false);

  useEffect(() => {
    loadGroups();
  }, []);

  const loadGroups = async () => {
    try {
      const data = await groupsService.getGroups();
      setGroups(data);
    } catch (error) {
      console.error('Error loading groups:', error);
    } finally {
      setLoading(false);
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

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const memberEmails = Array.from(selectedContacts);
      await groupsService.createGroup(newGroupName, newGroupDescription || undefined, memberEmails);
      setNewGroupName('');
      setNewGroupDescription('');
      setSelectedContacts(new Set());
      setShowCreateModal(false);
      loadGroups();
    } catch (error) {
      console.error('Error creating group:', error);
      alert('Failed to create group');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteGroup = async (id: string) => {
    if (!confirm('Are you sure you want to delete this group? All quotes in this group will also be deleted.')) {
      return;
    }
    try {
      await groupsService.deleteGroup(id);
      loadGroups();
    } catch (error) {
      console.error('Error deleting group:', error);
      alert('Failed to delete group');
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
    <div className="min-h-screen">
      <div className="bg-gradient-to-r from-orange-500 to-pink-500 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-3xl font-bold text-white mb-1">Groups</h1>
              <p className="text-orange-100 text-sm">Share quotes with friends and family</p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="w-full sm:w-auto text-center bg-white text-orange-600 px-5 py-2.5 rounded-xl font-bold hover:scale-105 active:scale-95 transition transform shadow-lg"
            >
              ✨ Create Group
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {groups.length === 0 ? (
          <div className="text-center py-12 bg-white/80 backdrop-blur rounded-3xl shadow-xl border-2 border-orange-100 p-8">
            <p className="text-gray-600 text-lg mb-4 font-semibold">No groups yet</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-gradient-to-r from-orange-500 to-pink-500 text-white px-6 py-3 rounded-xl font-bold hover:scale-105 transition transform shadow-lg"
            >
              Create your first group
            </button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {groups.map(group => (
              <div
                key={group.id}
                className="bg-white/80 backdrop-blur rounded-3xl shadow-xl hover:shadow-2xl transition-all transform hover:scale-105 p-6 border-2 border-orange-100"
              >
                <h3 className="text-xl font-bold bg-gradient-to-r from-orange-600 to-pink-600 bg-clip-text text-transparent mb-2">
                  {group.name}
                </h3>
                {group.description && (
                  <p className="text-gray-600 mb-4 text-sm">{group.description}</p>
                )}

                <div className="flex gap-2">
                  <Link
                    to={`/groups/${group.id}`}
                    className="flex-1 px-4 py-2.5 bg-gradient-to-r from-orange-500 to-pink-500 text-white rounded-xl hover:scale-105 active:scale-95 transition transform text-sm font-bold text-center shadow-lg"
                  >
                    View Quotes
                  </Link>
                  <button
                    onClick={() => handleDeleteGroup(group.id)}
                    className="px-4 py-2.5 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 active:scale-95 transition transform text-sm font-bold border-2 border-red-200"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showCreateModal && (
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
                  className="w-full px-4 py-3 bg-gradient-to-r from-orange-500 to-pink-500 text-white rounded-xl font-bold hover:scale-105 transition transform shadow-lg"
                >
                  📱 Pick from Phone Contacts
                </button>
                {selectedContacts.size > 0 && (
                  <div className="mt-3">
                    <p className="text-xs font-semibold text-gray-700 mb-2">
                      Selected Members ({selectedContacts.size}):
                    </p>
                    <div className="space-y-1 max-h-32 overflow-y-auto">
                      {Array.from(selectedContacts).map(email => (
                        <div
                          key={email}
                          className="flex items-center justify-between p-2 bg-gradient-to-r from-orange-50 to-pink-50 rounded-lg text-xs border border-orange-100"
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
                    setShowCreateModal(false);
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
                  disabled={creating}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-500 to-pink-500 text-white rounded-xl font-bold hover:scale-105 transition transform disabled:opacity-50 shadow-lg"
                >
                  {creating ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDeviceContacts && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 max-h-[80vh] overflow-y-auto border-2 border-orange-100">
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

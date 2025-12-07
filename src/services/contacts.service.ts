import { supabase } from '../lib/supabase';
import { Contact } from '../lib/types';

export const contactsService = {
  async getContacts(): Promise<Contact[]> {
    const { data, error } = await supabase
      .from('contacts')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async addContact(email: string, nickname?: string): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data: contactUser } = await supabase
      .from('auth.users')
      .select('id')
      .eq('email', email)
      .maybeSingle();

    const { error } = await supabase
      .from('contacts')
      .insert({
        user_id: user.id,
        contact_user_id: contactUser?.id,
        contact_email: email,
        nickname,
      });

    if (error) throw error;
  },

  async deleteContact(contactId: string): Promise<void> {
    const { error } = await supabase
      .from('contacts')
      .delete()
      .eq('id', contactId);

    if (error) throw error;
  },

  async updateContact(contactId: string, nickname: string): Promise<void> {
    const { error } = await supabase
      .from('contacts')
      .update({ nickname })
      .eq('id', contactId);

    if (error) throw error;
  },
};

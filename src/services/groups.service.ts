import { supabase } from '../lib/supabase';
import { Group, GroupQuote, GroupMember } from '../lib/types';

export class GroupsService {
  async getGroups(): Promise<Group[]> {
    const { data, error } = await supabase
      .from('groups')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async createGroup(name: string, description?: string, memberEmails?: string[]): Promise<Group> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('groups')
      .insert([{ name, description, user_id: user.id }])
      .select()
      .single();

    if (error) throw error;

    if (memberEmails && memberEmails.length > 0) {
      await this.addMembersByEmail(data.id, memberEmails);
    }

    return data;
  }

  async addMembersByEmail(groupId: string, emails: string[]): Promise<void> {
    const { data: users } = await supabase.rpc('get_users_by_emails', { emails });

    if (users && users.length > 0) {
      const members = users.map((user: any) => ({
        group_id: groupId,
        user_id: user.user_id,
      }));

      const { error } = await supabase
        .from('group_members')
        .insert(members);

      if (error) throw error;
    }
  }

  async getGroupMembers(groupId: string): Promise<GroupMember[]> {
    const { data, error } = await supabase
      .from('group_members')
      .select('*')
      .eq('group_id', groupId);

    if (error) throw error;
    return data || [];
  }

  async deleteGroup(id: string): Promise<void> {
    const { error } = await supabase
      .from('groups')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  async getGroupQuotes(groupId: string): Promise<GroupQuote[]> {
    const { data, error } = await supabase
      .from('group_quotes')
      .select('*')
      .eq('group_id', groupId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async addQuoteToGroup(groupId: string, text: string, author: string, category?: string): Promise<GroupQuote> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('group_quotes')
      .insert([{ group_id: groupId, text, author, category }])
      .select()
      .single();

    if (error) throw error;

    // Create notifications for all group members except the current user
    const { data: members } = await supabase
      .from('group_members')
      .select('user_id')
      .eq('group_id', groupId)
      .neq('user_id', user.id);

    if (members && members.length > 0) {
      const notifications = members.map(member => ({
        user_id: member.user_id,
        group_id: groupId,
        quote_id: data.id,
        shared_by: user.id
      }));

      await supabase.from('notifications').insert(notifications);
    }

    return data;
  }

  async deleteGroupQuote(id: string): Promise<void> {
    const { error } = await supabase
      .from('group_quotes')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }
}

export const groupsService = new GroupsService();

import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Escrow, EscrowWithDetails, CreateEscrowData, AuditLogEvent } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { blockchainService } from '../services/blockchain.service';

export const useEscrow = () => {
  const { user } = useAuth();
  const [escrows, setEscrows] = useState<Escrow[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchEscrows();
      subscribeToEscrows();
    }
  }, [user]);

  const fetchEscrows = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('escrows')
        .select('*')
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setEscrows(data || []);
    } catch (error) {
      console.error('Error fetching escrows:', error);
    } finally {
      setLoading(false);
    }
  };

  const subscribeToEscrows = () => {
    if (!user) return;

    const subscription = supabase
      .channel('escrow_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'escrows',
        },
        (payload) => {
          console.log('Escrow change detected:', payload);
          fetchEscrows();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  };

  const createEscrow = async (data: CreateEscrowData): Promise<Escrow> => {
    if (!user) throw new Error('User not authenticated');

    try {
      // Create blockchain transaction
      const txHash = await blockchainService.createEscrow(
        data.receiver_address,
        data.amount,
        data.token
      );

      // Calculate expiration date
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + data.duration_days);

      // Create escrow record
      const escrowData = {
        sender_id: user.id,
        receiver_address: data.receiver_address.toLowerCase(),
        amount: data.amount,
        token: data.token,
        description: data.description,
        duration_days: data.duration_days,
        expires_at: expiresAt.toISOString(),
        require_dao_approval: data.require_dao_approval,
        blockchain_tx_hash: txHash,
        blockchain_status: 'pending',
        status: 'pending',
      };

      const { data: escrow, error } = await supabase
        .from('escrows')
        .insert(escrowData)
        .select()
        .maybeSingle();

      if (error) throw error;
      if (!escrow) throw new Error('Failed to create escrow');

      // Add conditions if provided
      if (data.conditions && data.conditions.length > 0) {
        const conditions = data.conditions.map(text => ({
          escrow_id: escrow.id,
          condition_text: text,
        }));

        await supabase.from('escrow_conditions').insert(conditions);
      }

      // Create audit log
      await createAuditLog(escrow.id, 'escrow_created', {
        amount: data.amount,
        token: data.token,
        receiver: data.receiver_address,
      });

      return escrow;
    } catch (error: any) {
      console.error('Error creating escrow:', error);
      throw error;
    }
  };

  const getEscrowDetails = async (escrowId: string): Promise<EscrowWithDetails | null> => {
    try {
      // Fetch escrow
      const { data: escrow, error: escrowError } = await supabase
        .from('escrows')
        .select('*')
        .eq('id', escrowId)
        .maybeSingle();

      if (escrowError) throw escrowError;
      if (!escrow) return null;

      // Fetch related data
      const [conditionsRes, approvalsRes, auditLogsRes, senderRes, receiverRes] = await Promise.all([
        supabase.from('escrow_conditions').select('*').eq('escrow_id', escrowId),
        supabase.from('escrow_approvals').select('*').eq('escrow_id', escrowId),
        supabase.from('escrow_audit_log').select('*').eq('escrow_id', escrowId).order('created_at', { ascending: false }),
        supabase.from('escrow_users').select('*').eq('id', escrow.sender_id).maybeSingle(),
        escrow.receiver_id ? supabase.from('escrow_users').select('*').eq('id', escrow.receiver_id).maybeSingle() : null,
      ]);

      return {
        ...escrow,
        conditions: conditionsRes.data || [],
        approvals: approvalsRes.data || [],
        audit_logs: auditLogsRes.data || [],
        sender: senderRes.data || undefined,
        receiver: receiverRes.data || undefined,
      };
    } catch (error) {
      console.error('Error fetching escrow details:', error);
      return null;
    }
  };

  const approveEscrow = async (escrowId: string): Promise<void> => {
    if (!user) throw new Error('User not authenticated');

    try {
      const signature = await blockchainService.approveRelease(escrowId);

      const { error } = await supabase
        .from('escrow_approvals')
        .insert({
          escrow_id: escrowId,
          approver_id: user.id,
          approver_role: 'sender', // Determine role based on user
          approved: true,
          signature,
          approved_at: new Date().toISOString(),
        });

      if (error) throw error;

      await createAuditLog(escrowId, 'escrow_approved', { approver: user.wallet_address });
    } catch (error) {
      console.error('Error approving escrow:', error);
      throw error;
    }
  };

  const disputeEscrow = async (escrowId: string, reason: string): Promise<void> => {
    if (!user) throw new Error('User not authenticated');

    try {
      const { error } = await supabase
        .from('escrows')
        .update({ status: 'disputed' })
        .eq('id', escrowId);

      if (error) throw error;

      await createAuditLog(escrowId, 'escrow_disputed', { 
        reason, 
        disputant: user.wallet_address 
      });
    } catch (error) {
      console.error('Error disputing escrow:', error);
      throw error;
    }
  };

  const refundEscrow = async (escrowId: string): Promise<void> => {
    if (!user) throw new Error('User not authenticated');

    try {
      const signature = await blockchainService.refundEscrow(escrowId);

      const { error } = await supabase
        .from('escrows')
        .update({ 
          status: 'refunded',
          cancelled_at: new Date().toISOString()
        })
        .eq('id', escrowId);

      if (error) throw error;

      await createAuditLog(escrowId, 'escrow_refunded', { signature });
    } catch (error) {
      console.error('Error refunding escrow:', error);
      throw error;
    }
  };

  const createAuditLog = async (
    escrowId: string,
    eventType: string,
    eventData: any
  ): Promise<void> => {
    try {
      await supabase.from('escrow_audit_log').insert({
        escrow_id: escrowId,
        event_type: eventType,
        event_data: eventData,
        actor_id: user?.id,
      });
    } catch (error) {
      console.error('Error creating audit log:', error);
    }
  };

  return {
    escrows,
    loading,
    createEscrow,
    getEscrowDetails,
    approveEscrow,
    disputeEscrow,
    refundEscrow,
    refreshEscrows: fetchEscrows,
  };
};

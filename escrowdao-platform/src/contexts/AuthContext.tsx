import React, { createContext, useContext, useEffect, useState } from 'react';
import { blockchainService } from '../services/blockchain.service';
import { supabase } from '../lib/supabase';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  walletAddress: string | null;
  loading: boolean;
  connectWallet: () => Promise<void>;
  disconnect: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkWalletConnection();
  }, []);

  const checkWalletConnection = async () => {
    try {
      const address = await blockchainService.getWalletAddress();
      if (address) {
        setWalletAddress(address);
        await loadUser(address);
      }
    } catch (error) {
      console.error('Failed to check wallet connection:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUser = async (address: string) => {
    try {
      const { data, error } = await supabase
        .from('escrow_users')
        .select('*')
        .eq('wallet_address', address.toLowerCase())
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        console.error('Error loading user:', error);
        return;
      }

      if (data) {
        setUser(data);
      } else {
        // Create new user if doesn't exist
        const newUser = {
          wallet_address: address.toLowerCase(),
          username: `User${address.slice(0, 6)}`,
        };

        const { data: createdUser, error: createError } = await supabase
          .from('escrow_users')
          .insert(newUser)
          .select()
          .maybeSingle();

        if (createError) {
          console.error('Error creating user:', createError);
        } else if (createdUser) {
          setUser(createdUser);
        }
      }
    } catch (error) {
      console.error('Error in loadUser:', error);
    }
  };

  const connectWallet = async () => {
    try {
      setLoading(true);
      const address = await blockchainService.connectWallet();
      setWalletAddress(address);
      await loadUser(address);
    } catch (error: any) {
      console.error('Wallet connection failed:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const disconnect = async () => {
    setUser(null);
    setWalletAddress(null);
  };

  return (
    <AuthContext.Provider value={{ user, walletAddress, loading, connectWallet, disconnect }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

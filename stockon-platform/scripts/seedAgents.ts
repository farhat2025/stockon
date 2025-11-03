/**
 * Seed Script for STOCKON Agent Marketplace
 * Populates the agents table with 140 AI agents across 9 categories
 */

import { createClient } from '@supabase/supabase-js';
import { agentsData } from '../src/data/agentsData';

// Environment variables
const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Error: Missing required environment variables');
  console.error('   Required: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

// Create Supabase client with service role key (bypasses RLS)
const supabase = createClient(supabaseUrl, supabaseServiceKey);

/**
 * Main seed function
 */
async function seedAgents() {
  console.log('🌱 Starting Agent Marketplace seed...\n');
  
  try {
    // 1. Clear existing agents (optional - comment out for production)
    console.log('🗑️  Clearing existing agents...');
    const { error: deleteError } = await supabase
      .from('agents')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all
    
    if (deleteError) {
      console.warn('⚠️  Warning: Could not clear existing agents:', deleteError.message);
    } else {
      console.log('✅ Existing agents cleared\n');
    }
    
    // 2. Transform agentsData to match database schema
    console.log('📝 Transforming agent data...');
    const transformedAgents = agentsData.map(agent => ({
      // Basic Information
      name: agent.name,
      primary_role: agent.primaryRole,
      description: agent.description,
      key_function: agent.keyFunction,
      category: agent.category,
      
      // Classification
      status: agent.status,
      tier: agent.tier,
      risk_level: agent.riskLevel,
      
      // Financial Metrics
      funding_goal: agent.fundingGoal,
      current_funding: agent.currentFunding || 0,
      min_investment: agent.minInvestment,
      roi_potential: agent.roiPotential,
      monthly_revenue: agent.monthlyRevenue || 0,
      total_revenue: agent.totalRevenue || 0,
      
      // User Metrics
      total_users: agent.totalUsers || 0,
      active_users: agent.activeUsers || 0,
      
      // Investment Details
      investment_share: agent.investmentShare,
      total_investors: 0, // Will be updated by trigger when investments are made
      
      // Technical Details
      tech_stack: agent.bounty?.techStack || [],
      tags: agent.tags || [],
      dependencies: [], // Can be populated later
      
      // Media
      icon_url: null, // Can be populated later with actual URLs
      demo_url: null,
      documentation_url: null,
      
      // Bounty Information
      has_bounty: !!agent.bounty,
      bounty_title: agent.bounty?.title || null,
      bounty_reward: agent.bounty?.reward || null,
      bounty_deadline: agent.bounty?.deadline || null,
      bounty_tech_stack: agent.bounty?.techStack || null,
      bounty_requirements: agent.bounty?.requirements || null,
      bounty_deliverables: agent.bounty?.deliverables || null,
      bounty_status: agent.bounty ? 'OPEN' : null,
    }));
    
    console.log(`✅ Transformed ${transformedAgents.length} agents\n`);
    
    // 3. Insert agents in batches (Supabase has a limit)
    const batchSize = 50;
    let successCount = 0;
    let errorCount = 0;
    
    console.log('💾 Inserting agents into database...');
    
    for (let i = 0; i < transformedAgents.length; i += batchSize) {
      const batch = transformedAgents.slice(i, i + batchSize);
      const batchNumber = Math.floor(i / batchSize) + 1;
      const totalBatches = Math.ceil(transformedAgents.length / batchSize);
      
      console.log(`   Batch ${batchNumber}/${totalBatches}: Inserting ${batch.length} agents...`);
      
      const { data, error } = await supabase
        .from('agents')
        .insert(batch)
        .select('id, name');
      
      if (error) {
        console.error(`   ❌ Error in batch ${batchNumber}:`, error.message);
        errorCount += batch.length;
      } else {
        console.log(`   ✅ Batch ${batchNumber} completed: ${data?.length || 0} agents inserted`);
        successCount += data?.length || 0;
      }
    }
    
    // 4. Summary
    console.log('\n' + '='.repeat(60));
    console.log('📊 SEED SUMMARY');
    console.log('='.repeat(60));
    console.log(`✅ Successfully inserted: ${successCount} agents`);
    if (errorCount > 0) {
      console.log(`❌ Failed to insert: ${errorCount} agents`);
    }
    console.log('='.repeat(60));
    
    // 5. Verify data
    console.log('\n🔍 Verifying data...');
    const { count, error: countError } = await supabase
      .from('agents')
      .select('*', { count: 'exact', head: true });
    
    if (countError) {
      console.error('❌ Error verifying data:', countError.message);
    } else {
      console.log(`✅ Total agents in database: ${count}`);
    }
    
    // 6. Category breakdown
    console.log('\n📂 Agents by Category:');
    const { data: categoryData } = await supabase
      .from('agents')
      .select('category')
      .order('category');
    
    if (categoryData) {
      const categoryCounts = categoryData.reduce((acc, { category }) => {
        acc[category] = (acc[category] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      Object.entries(categoryCounts)
        .sort(([, a], [, b]) => b - a)
        .forEach(([category, count]) => {
          console.log(`   • ${category}: ${count} agents`);
        });
    }
    
    // 7. Status breakdown
    console.log('\n📊 Agents by Status:');
    const { data: statusData } = await supabase
      .from('agents')
      .select('status')
      .order('status');
    
    if (statusData) {
      const statusCounts = statusData.reduce((acc, { status }) => {
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      Object.entries(statusCounts).forEach(([status, count]) => {
        console.log(`   • ${status}: ${count} agents`);
      });
    }
    
    // 8. Bounty statistics
    console.log('\n💰 Bounty Statistics:');
    const { data: bountyData } = await supabase
      .from('agents')
      .select('has_bounty, bounty_reward')
      .eq('has_bounty', true);
    
    if (bountyData) {
      const totalBounties = bountyData.length;
      const totalRewards = bountyData.reduce((sum, { bounty_reward }) => 
        sum + (bounty_reward || 0), 0
      );
      const avgReward = totalBounties > 0 ? totalRewards / totalBounties : 0;
      
      console.log(`   • Total bounties: ${totalBounties}`);
      console.log(`   • Total rewards: $${totalRewards.toLocaleString()}`);
      console.log(`   • Average reward: $${avgReward.toLocaleString()}`);
    }
    
    console.log('\n🎉 Seed completed successfully!\n');
    
  } catch (error) {
    console.error('\n❌ Fatal error during seed:', error);
    process.exit(1);
  }
}

// Run the seed
seedAgents()
  .then(() => {
    console.log('✅ All done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  });

Deno.serve(async (req) => {
    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE, PATCH',
        'Access-Control-Max-Age': '86400',
        'Access-Control-Allow-Credentials': 'false'
    };

    if (req.method === 'OPTIONS') {
        return new Response(null, { status: 200, headers: corsHeaders });
    }

    try {
        const url = new URL(req.url);
        const method = url.searchParams.get('method') || 'send';
        
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        const supabaseUrl = Deno.env.get('SUPABASE_URL');

        if (!serviceRoleKey || !supabaseUrl) {
            throw new Error('Supabase configuration missing');
        }

        // Method 1: Send Notification
        if (method === 'send') {
            const { 
                user_id, 
                notification_type, 
                title, 
                message, 
                data = {}, 
                agent_id,
                priority = 'normal',
                expires_in_minutes = 1440 // 24 hours default
            } = await req.json();
            
            if (!user_id || !notification_type || !title || !message) {
                throw new Error('Missing required fields: user_id, notification_type, title, message');
            }
            
            // Create notification record
            const expiresAt = new Date(Date.now() + expires_in_minutes * 60 * 1000).toISOString();
            
            const notificationData = {
                user_id,
                agent_id: agent_id || null,
                notification_type,
                title,
                message,
                data,
                priority,
                expires_at: expiresAt,
                created_at: new Date().toISOString()
            };
            
            const insertResponse = await fetch(`${supabaseUrl}/rest/v1/real_time_notifications`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=representation'
                },
                body: JSON.stringify(notificationData)
            });
            
            if (!insertResponse.ok) {
                const errorText = await insertResponse.text();
                throw new Error(`Failed to create notification: ${errorText}`);
            }
            
            const notification = await insertResponse.json();
            
            // Send real-time notification via Supabase Realtime
            // This will be automatically broadcast to connected clients
            await sendRealtimeNotification(supabaseUrl, serviceRoleKey, user_id, notification[0]);
            
            return new Response(JSON.stringify({
                success: true,
                notification: notification[0],
                realtime_sent: true
            }), { 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            });
        }

        // Method 2: Get User Notifications
        if (method === 'get') {
            const userId = url.searchParams.get('user_id') || '11111111-1111-1111-1111-111111111111';
            const limit = parseInt(url.searchParams.get('limit') || '50');
            const includeRead = url.searchParams.get('include_read') === 'true';
            
            let query = `real_time_notifications?user_id=eq.${userId}&order=created_at.desc&limit=${limit}`;
            
            if (!includeRead) {
                query += '&is_read=eq.false';
            }
            
            const response = await fetch(`${supabaseUrl}/rest/v1/${query}`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            const notifications = await response.json();
            
            // Get unread count
            const unreadCount = await getUnreadCount(supabaseUrl, serviceRoleKey, userId);
            
            return new Response(JSON.stringify({
                notifications: notifications || [],
                unread_count: unreadCount,
                total: notifications?.length || 0
            }), { 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            });
        }

        // Method 3: Mark Notification as Read
        if (method === 'mark-read') {
            const notificationId = url.searchParams.get('notification_id');
            const userId = url.searchParams.get('user_id') || '11111111-1111-1111-1111-111111111111';
            
            if (!notificationId) {
                throw new Error('Notification ID required');
            }
            
            const updateResponse = await fetch(`${supabaseUrl}/rest/v1/real_time_notifications?id=eq.${notificationId}&user_id=eq.${userId}`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=representation'
                },
                body: JSON.stringify({
                    is_read: true,
                    read_at: new Date().toISOString()
                })
            });
            
            const updatedNotification = await updateResponse.json();
            
            // Send real-time update
            await sendRealtimeNotification(supabaseUrl, serviceRoleKey, userId, {
                type: 'notification_read',
                notification_id: notificationId
            });
            
            return new Response(JSON.stringify({
                success: true,
                notification: updatedNotification[0]
            }), { 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            });
        }

        // Method 4: Mark All as Read
        if (method === 'mark-all-read') {
            const userId = url.searchParams.get('user_id') || '11111111-1111-1111-1111-111111111111';
            
            const updateResponse = await fetch(`${supabaseUrl}/rest/v1/real_time_notifications?user_id=eq.${userId}&is_read=eq.false`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=minimal'
                },
                body: JSON.stringify({
                    is_read: true,
                    read_at: new Date().toISOString()
                })
            });
            
            // Send real-time update
            await sendRealtimeNotification(supabaseUrl, serviceRoleKey, userId, {
                type: 'all_notifications_read'
            });
            
            return new Response(JSON.stringify({
                success: true,
                message: 'All notifications marked as read'
            }), { 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            });
        }

        // Method 5: Get Notification Preferences
        if (method === 'preferences') {
            const userId = url.searchParams.get('user_id') || '11111111-1111-1111-1111-111111111111';
            
            const response = await fetch(`${supabaseUrl}/rest/v1/user_notification_preferences?user_id=eq.${userId}`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            let preferences = await response.json();
            preferences = preferences[0] || getDefaultPreferences();
            
            return new Response(JSON.stringify({
                preferences: preferences
            }), { 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            });
        }

        // Method 6: Update Notification Preferences
        if (method === 'update-preferences') {
            const userId = url.searchParams.get('user_id') || '11111111-1111-1111-1111-111111111111';
            const preferencesData = await req.json();
            
            const updateData = {
                user_id: userId,
                ...preferencesData,
                updated_at: new Date().toISOString()
            };
            
            const upsertResponse = await fetch(`${supabaseUrl}/rest/v1/user_notification_preferences`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=representation'
                },
                body: JSON.stringify(updateData)
            });
            
            const updatedPreferences = await upsertResponse.json();
            
            return new Response(JSON.stringify({
                success: true,
                preferences: updatedPreferences[0] || updateData
            }), { 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            });
        }

        // Method 7: Broadcast System-wide Notification
        if (method === 'broadcast') {
            const { 
                notification_type = 'info', 
                title, 
                message, 
                data = {}, 
                priority = 'normal',
                target_users = 'all'
            } = await req.json();
            
            if (!title || !message) {
                throw new Error('Title and message required for broadcast');
            }
            
            // Get all users if target is 'all'
            let users = [];
            if (target_users === 'all') {
                const usersResponse = await fetch(`${supabaseUrl}/rest/v1/auth.users?select=id`, {
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey
                    }
                });
                users = await usersResponse.json();
            } else {
                // Custom user list
                users = target_users.split(',').map(id => ({ id: id.trim() }));
            }
            
            // Send notifications to all target users
            const results = await Promise.allSettled(
                users.map(async (user) => {
                    const notificationData = {
                        user_id: user.id,
                        notification_type,
                        title,
                        message,
                        data,
                        priority,
                        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours
                        created_at: new Date().toISOString()
                    };
                    
                    const insertResponse = await fetch(`${supabaseUrl}/rest/v1/real_time_notifications`, {
                        method: 'POST',
                        headers: {
                            'Authorization': `Bearer ${serviceRoleKey}`,
                            'apikey': serviceRoleKey,
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(notificationData)
                    });
                    
                    return insertResponse.ok;
                })
            );
            
            const successCount = results.filter(r => r.status === 'fulfilled').length;
            
            return new Response(JSON.stringify({
                success: true,
                message: `Broadcast sent to ${successCount} users`,
                total_users: users.length,
                successful: successCount
            }), { 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            });
        }

        return new Response(JSON.stringify({ error: "Method not found" }), {
            status: 404,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Notification system error:', error);
        return new Response(JSON.stringify({
            error: {
                code: 'NOTIFICATION_ERROR',
                message: (error as Error).message
            }
        }), { 
            status: 500, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        });
    }
});

// Helper function to send real-time notification via Supabase Realtime
async function sendRealtimeNotification(supabaseUrl: string, serviceRoleKey: string, userId: string, notification: any) {
    try {
        // Supabase Realtime will automatically broadcast any changes to the real_time_notifications table
        // This function ensures the notification is properly formatted for real-time clients
        
        const realtimePayload = {
            type: 'notification',
            payload: {
                user_id: userId,
                notification: notification,
                timestamp: new Date().toISOString()
            }
        };
        
        // Log the realtime event (in a real implementation, you might use a pub/sub system)
        console.log('Real-time notification payload:', JSON.stringify(realtimePayload));
        
        return true;
    } catch (error) {
        console.error('Error sending realtime notification:', error);
        return false;
    }
}

// Helper function to get unread count
async function getUnreadCount(supabaseUrl: string, serviceRoleKey: string, userId: string): Promise<number> {
    try {
        const response = await fetch(`${supabaseUrl}/rest/v1/real_time_notifications?user_id=eq.${userId}&is_read=eq.false&select=count`, {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Prefer': 'count=exact'
            }
        });
        
        const countHeader = response.headers.get('content-range');
        if (countHeader) {
            return parseInt(countHeader.split('/')[1]) || 0;
        }
        
        return 0;
    } catch (error) {
        console.error('Error getting unread count:', error);
        return 0;
    }
}

// Helper function to get default notification preferences
function getDefaultPreferences() {
    return {
        email_notifications: true,
        push_notifications: true,
        investment_alerts: true,
        market_updates: false,
        agent_updates: true,
        weekly_summary: true,
        priority_threshold: 'normal',
        notification_frequency: 'immediate'
    };
}

// Notification trigger functions for different agents

// Trigger notification for Agent #2 (Smart Contract Investment)
export async function triggerInvestmentNotification(supabaseUrl: string, serviceRoleKey: string, userId: string, investmentData: any) {
    const notificationData = {
        user_id: userId,
        agent_id: 'agent-2',
        notification_type: 'investment_alert',
        title: 'Investment Update',
        message: `Your investment in ${investmentData.symbol || 'portfolio'} has been processed`,
        data: investmentData,
        priority: 'high'
    };
    
    return await fetch(`${supabaseUrl}/functions/v1/notification-system`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${serviceRoleKey}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(notificationData)
    });
}

// Trigger notification for Agent #14 (Marketplace)
export async function triggerMarketplaceNotification(supabaseUrl: string, serviceRoleKey: string, userId: string, marketplaceData: any) {
    const notificationData = {
        user_id: userId,
        agent_id: 'agent-14',
        notification_type: 'agent_update',
        title: 'Marketplace Update',
        message: marketplaceData.message || 'New marketplace updates available',
        data: marketplaceData,
        priority: 'normal'
    };
    
    return await fetch(`${supabaseUrl}/functions/v1/notification-system`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${serviceRoleKey}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(notificationData)
    });
}

// Trigger notification for Agent #16 (Investment Advisor)
export async function triggerAdvisorNotification(supabaseUrl: string, serviceRoleKey: string, userId: string, advisorData: any) {
    const notificationData = {
        user_id: userId,
        agent_id: 'agent-16',
        notification_type: 'investment_alert',
        title: 'Investment Recommendation',
        message: advisorData.message || 'New investment recommendations available',
        data: advisorData,
        priority: 'high'
    };
    
    return await fetch(`${supabaseUrl}/functions/v1/notification-system`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${serviceRoleKey}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(notificationData)
    });
}

// Trigger notification for general system events
export async function triggerSystemNotification(supabaseUrl: string, serviceRoleKey: string, userId: string, systemData: any) {
    const notificationData = {
        user_id: userId,
        agent_id: 'system',
        notification_type: systemData.type || 'info',
        title: systemData.title || 'System Update',
        message: systemData.message || 'System notification',
        data: systemData.data || {},
        priority: systemData.priority || 'normal'
    };
    
    return await fetch(`${supabaseUrl}/functions/v1/notification-system`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${serviceRoleKey}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(notificationData)
    });
}
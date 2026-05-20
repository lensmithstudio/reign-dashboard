// API service for Reign AI backend
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://reignai-backend-clean.vercel.app';

export class ReignAPI {
  
  // Test backend connection
  static async healthCheck() {
    const response = await fetch(`${API_URL}/`);
    return response.json();
  }

  // Run agent with message
  static async runAgent(payload) {
    const response = await fetch(`${API_URL}/webhook`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: payload.message,
        customer_number: payload.customer_number || 'dashboard_user',
        org_id: payload.org_id,
        tool_id: payload.tool_id,
      }),
    });
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }
    
    return response.json();
  }

  // Test Claude API directly
  static async testClaude(message = "Hello from dashboard!") {
    const response = await fetch(`${API_URL}/test`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message }),
    });
    
    if (!response.ok) {
      throw new Error(`Test failed: ${response.status}`);
    }
    
    return response.json();
  }

  // Get debug info
  static async getDebug() {
    const response = await fetch(`${API_URL}/debug`);
    return response.json();
  }
}

// Supabase data fetching
export class DataAPI {
  
  // Get agent runs for org
  static async getAgentRuns(supabase, orgId, limit = 100) {
    const { data, error } = await supabase
      .from('agent_runs')
      .select('*')
      .eq('org_id', orgId)
      .order('created_at', { ascending: false })
      .limit(limit);
    
    if (error) throw error;
    return data;
  }

  // Get conversations for org
  static async getConversations(supabase, orgId, limit = 100) {
    const { data, error } = await supabase
      .from('conversations')
      .select('*')
      .eq('org_id', orgId)
      .order('created_at', { ascending: false })
      .limit(limit);
    
    if (error) throw error;
    return data;
  }

  // Save agent run
  static async saveAgentRun(supabase, run) {
    const { data, error } = await supabase
      .from('agent_runs')
      .insert([{
        org_id: run.org_id,
        user_id: run.user_id,
        tool_id: run.tool_id,
        status: run.status,
        input: run.input,
        output: run.output,
        duration_ms: run.duration_ms,
      }])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  // Get stats for org
  static async getOrgStats(supabase, orgId) {
    // Get total runs
    const { count: totalRuns } = await supabase
      .from('agent_runs')
      .select('*', { count: 'exact', head: true })
      .eq('org_id', orgId);

    // Get runs by tool
    const { data: runsByTool } = await supabase
      .from('agent_runs')
      .select('tool_id')
      .eq('org_id', orgId);

    // Count by tool_id
    const toolCounts = {};
    runsByTool?.forEach(run => {
      toolCounts[run.tool_id] = (toolCounts[run.tool_id] || 0) + 1;
    });

    // Get success rate
    const { count: successCount } = await supabase
      .from('agent_runs')
      .select('*', { count: 'exact', head: true })
      .eq('org_id', orgId)
      .eq('status', 'completed');

    const successRate = totalRuns > 0 ? (successCount / totalRuns * 100).toFixed(1) : 0;

    return {
      totalRuns: totalRuns || 0,
      toolCounts,
      successRate: parseFloat(successRate),
      hoursSaved: Math.round((totalRuns || 0) * 0.5), // Estimate: 30 min per run
    };
  }
}

// Tool runner - wraps backend API + Supabase logging
export class ToolRunner {
  
  static async runTool(supabase, user, toolId, input) {
    const startTime = Date.now();
    
    try {
      // Call backend API
      const result = await ReignAPI.runAgent({
        message: input.message,
        customer_number: user.email,
        org_id: user.org_id,
        tool_id: toolId,
      });
      
      const duration = Date.now() - startTime;
      
      // Save to Supabase
      await DataAPI.saveAgentRun(supabase, {
        org_id: user.org_id,
        user_id: user.id,
        tool_id: toolId,
        status: 'completed',
        input: input,
        output: result,
        duration_ms: duration,
      });
      
      return {
        success: true,
        result,
        duration,
      };
      
    } catch (error) {
      const duration = Date.now() - startTime;
      
      // Log failure
      await DataAPI.saveAgentRun(supabase, {
        org_id: user.org_id,
        user_id: user.id,
        tool_id: toolId,
        status: 'failed',
        input: input,
        output: { error: error.message },
        duration_ms: duration,
      });
      
      throw error;
    }
  }
}

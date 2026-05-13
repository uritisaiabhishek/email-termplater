// Test utility to verify Supabase connection
export async function testSupabaseConnection() {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  
  console.log('=== Supabase Connection Test ===');
  
  // Test 1: Check environment variables
  if (!supabaseUrl) {
    console.error('❌ VITE_SUPABASE_URL is missing');
    return false;
  }
  
  if (!supabaseAnonKey) {
    console.error('❌ VITE_SUPABASE_ANON_KEY is missing');
    return false;
  }
  
  console.log('✅ Environment variables found');
  console.log('📝 Supabase URL:', supabaseUrl);
  
  // Test 2: Check URL format
  if (!supabaseUrl.startsWith('https://')) {
    console.error('❌ Supabase URL should start with https://');
    return false;
  }
  
  // Test 3: Try to connect to Edge Function
  try {
    const response = await fetch(`${supabaseUrl}/functions/v1/send-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'apikey': supabaseAnonKey,
      },
      body: JSON.stringify({
        to: 'test@example.com',
        subject: 'Test',
        html: '<p>Test</p>',
      }),
    });
    
    console.log('📧 Edge Function response status:', response.status);
    
    if (response.status === 400 || response.status === 500) {
      console.log('✅ Edge Function is accessible (getting expected error for test data)');
      return true;
    } else {
      console.log('📝 Edge Function response:', await response.text());
      return true;
    }
  } catch (error) {
    console.error('❌ Network error connecting to Edge Function:', error);
    return false;
  }
}

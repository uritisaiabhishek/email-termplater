const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PUT, DELETE",
};

function createErrorResponse(message: string, status: number = 500) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function createSuccessResponse(data: any) {
  return new Response(JSON.stringify(data), {
    status: 200,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  // Only allow POST requests for email sending
  if (req.method !== "POST") {
    return createErrorResponse("Method not allowed", 405);
  }

  console.log("Processing email sending request");

  // Handle authentication - allow anonymous access for email sending
  const authHeader = req.headers.get("authorization");
  if (!authHeader) {
    // No auth header provided, but we'll allow it for email sending
    console.log("No auth header - allowing anonymous access for email sending");
  }

  try {
    const body = await req.json();
    const { to, subject, html } = body;
    
    // Validate required fields
    if (!to || !subject || !html) {
      return createErrorResponse("Missing required fields: to, subject, html", 400);
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(to)) {
      return createErrorResponse("Invalid email address format", 400);
    }

    // Check SendGrid configuration
    const apiKey = Deno.env.get("SENDGRID_API_KEY");
    const from = Deno.env.get("SENDGRID_FROM_EMAIL");
    
    if (!apiKey || !from) {
      console.error("SendGrid configuration missing:", { apiKey: !!apiKey, from: !!from });
      return createErrorResponse("SendGrid not configured. Please check environment variables.", 500);
    }

    console.log("Sending email via SendGrid:", { to, from, subject });

    // Send email via SendGrid API
    const sendgridResponse = await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: to }] }],
        from: { email: from },
        subject,
        content: [{ type: "text/html", value: html }],
      }),
    });

    if (!sendgridResponse.ok) {
      const errorText = await sendgridResponse.text();
      console.error("SendGrid API error:", errorText);
      return createErrorResponse(`SendGrid error: ${errorText}`, 500);
    }

    console.log("Email sent successfully");
    return createSuccessResponse({ success: true, message: "Email sent successfully" });
    
  } catch (error) {
    console.error("Error processing request:", error);
    const message = error instanceof Error ? error.message : "Unknown error occurred";
    return createErrorResponse(message, 500);
  }
});

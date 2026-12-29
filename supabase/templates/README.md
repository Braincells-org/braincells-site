# BrainCells Supabase Email Templates

The Supabase MCP server cannot edit Auth email templates directly, so copy these into **Supabase Dashboard (`lunozzoepfzccsyedupj`) → Authentication → Emails → Templates**:

1. **Confirm signup**
   - **Subject:** `Verify your BrainCells ID`
   - **Body:** Paste [confirm-signup.html](./confirm-signup.html)

2. **Reset password**
   - **Subject:** `Reset your BrainCells password`
   - **Body:** Paste [reset-password.html](./reset-password.html)

## Required Redirect URLs
Under **Authentication → URL Configuration**:
- **Site URL:** `https://braincells-org.pages.dev`
- **Redirect URLs:**
  - `https://braincells-org.pages.dev/verifypage`
  - `https://braincells-org.pages.dev/login`
  - `https://braincells-org.pages.dev/reset-password`
  - `http://localhost:5173/verifypage`
  - `http://localhost:5173/login`
  - `http://localhost:5173/reset-password`

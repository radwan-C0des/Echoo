# 🔧 Real-Time Debug Guide

## Quick Check

Open your browser **Console (F12)** while on a chat page. You should see logs like:

```
Setting up real-time for chat {chatId}
✓ Real-time subscribed to chat {chatId}
```

If you DON'T see these logs, check:
1. ✅ Is Supabase real-time enabled on tables? (Dashboard → Database → Replication)
2. ✅ WebSocket connection active? (DevTools → Network → filter by "ws")

---

## Real-Time Event Logs

When messages come in, you'll see console logs like:

```
INSERT event received: {payload}
New message fetched and calling onNewMessage: {message}
```

or for read receipts:

```
message_status event received: {payload}
```

---

## If It's Not Working

### Step 1: Check Supabase Real-Time is ENABLED

**Go to:** Supabase Dashboard → Your Project → Database → Replication

**Enable (toggle ON) these tables:**
- ✅ `messages`
- ✅ `message_status`
- ✅ `typing_indicators`
- ✅ `chats`
- ✅ `chat_participants`

This is **REQUIRED** - without it, real-time will NOT work.

---

### Step 2: Check Browser Console (F12)

**If you see:**
```
Setting up real-time for chat {chatId}
```
→ Hook is initializing ✅

**If you see:**
```
✓ Real-time subscribed to chat {chatId}
```
→ WebSocket connection established ✅

**If you see:**
```
INSERT event received:
New message fetched and calling onNewMessage:
```
→ Message received in real-time ✅

**If you DON'T see anything**, then:
- Real-time is not enabled on Supabase
- Or WebSocket is blocked (check DevTools Network tab)

---

### Step 3: Check Network Tab (DevTools)

1. Open DevTools (F12)
2. Go to **Network** tab
3. Filter by **"ws"** (WebSocket)
4. Refresh the page
5. Look for connections like:
   ```
   wss://your-project.supabase.co/realtime/v1/websocket
   ```

**If you see this connection:**
- Status: `101 Switching Protocols`
- Type: `websocket`
→ Connection is working ✅

**If you DON'T see it:**
- WebSocket is blocked (firewall, proxy, corporate network)
- Or Supabase real-time is not enabled

---

### Step 4: Test in Two Tabs

1. **Tab 1:** Open chat between User A and User B
2. **Tab 2:** Open same chat logged in as User B
3. **Tab 1:** Send a message
4. **Tab 2:** Look for these console logs:
   ```
   INSERT event received: {...}
   New message fetched and calling onNewMessage: {...}
   ```
5. **Tab 2:** Check if message appears instantly
   - ✅ YES = Real-time is working!
   - ❌ NO = Debug step 1-3 above

---

## Common Issues & Solutions

### Issue: "No console logs appear"

**Solution:**
1. Make sure you're on a chat page (not chats list)
2. Refresh the page to trigger `useEffect`
3. You should see "Setting up real-time..."

### Issue: "WebSocket closes after a few seconds"

**Solution:**
This is normal on free Supabase tier. Connection auto-reconnects.

### Issue: "Messages appear but with delay"

**Solution:**
1. Check internet speed
2. Check browser DevTools → Network → measure latency
3. May need better internet or different region

### Issue: "Works in development, not in production"

**Solution:**
Make sure real-time is ALSO enabled on production Supabase project!

---

## Console Log Reference

These are all the possible logs you might see:

```typescript
// Hook setup
"Setting up real-time for chat {chatId}"
"Setting up real-time for chat list"

// Connection established
"✓ Real-time subscribed to chat {chatId}"
"✓ Real-time subscribed to chat list"

// Errors
"✗ Real-time channel error for chat {chatId}"
"useRealtimeMessages: chatId is missing"

// Events received
"INSERT event received: {payload}"
"UPDATE event received: {payload}"
"message_status event received: {payload}"

// Data fetching
"New message fetched and calling onNewMessage:"
"Updated message fetched:"
"Error fetching new message:"

// Channel status
"Channel status for chat {chatId}: SUBSCRIBED"
"Channel status for chat {chatId}: CLOSED"
"Chat list channel status: SUBSCRIBED"

// Cleanup
"Cleaning up real-time for chat {chatId}"
"Cleaning up real-time for chat list"
```

---

## Performance Check

In DevTools Console, paste this and check latency:

```javascript
// Messages appear instantly when:
// Time from INSERT event to UI update < 200ms

// If > 500ms, check:
// 1. Internet speed
// 2. Supabase project region
// 3. Browser performance
```

---

## Troubleshooting Checklist

Before assuming real-time is broken:

- [ ] Real-time enabled on all 5 tables in Supabase?
- [ ] WebSocket visible in DevTools Network tab?
- [ ] Console logs showing "✓ Real-time subscribed"?
- [ ] Tested with 2 browser tabs?
- [ ] Sent a message while watching console?
- [ ] Not in private/incognito mode?
- [ ] Not on corporate VPN/firewall blocking WebSockets?
- [ ] Tried refreshing the page?
- [ ] Tried in a different browser?

If all above are OK, real-time should work! ✅

---

## Quick Test

1. Open DevTools (F12)
2. Go to Console tab
3. Open chat page
4. You should immediately see:
   ```
   Setting up real-time for chat {chatId}
   ✓ Real-time subscribed to chat {chatId}
   ```

If you don't see this, real-time is not enabled on Supabase.

---

**Need help?** Check the main `README_REALTIME.md` or `REALTIME_SETUP.md`

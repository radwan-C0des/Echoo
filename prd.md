Technical Stack

Framework: Next.js (App Router)
UI Library: Material-UI (MUI)
Backend & Database: Supabase (PostgreSQL)
Authentication: Supabase Auth(mcp is already connected project name is Echoo)
Real-time: Supabase Realtime
Storage: Supabase Storage (images/files)
Email: Supabase Auth Email
Deployment: Vercel
Styling: Modern, minimal design (no gradients)
Responsive: Mobile-first approach


User Roles
1. Regular User

Send/receive messages
Create/view stories
Manage profile
Create/join group chats (unlimited)
Unlimited message history

2. Admin (Initial Setup)

View total user count
Monitor active users
Manage users (block/unblock/delete)
View system statistics
Access admin dashboard
Control entire app
First registered user automatically becomes admin


Core Features & Pages
1. Authentication Pages
Sign Up Page (/signup)
Fields:

Full Name (required)
Email (required, validated)
Password (required, min 8 characters)
Confirm Password (required, must match)
Gender (select: Male/Female/Other/Prefer not to say)
Date of Birth (date picker, must be 13+)
Profile Picture (optional, upload to Supabase Storage)

Functionality:

Form validation with MUI components
Password strength indicator
Email verification via Supabase Auth
Auto-login after successful signup
First user automatically assigned admin role
Profile picture upload to Supabase Storage bucket

Sign In Page (/signin)
Fields:

Email
Password
Remember me checkbox

Functionality:

Supabase Auth email/password authentication
"Forgot password" link
Redirect to main chat after login
Session persistence

Forgot Password Page (/forgot-password)

Email input
Send reset link via Supabase Auth Email
Password reset flow
Confirmation page

Email Verification Page (/verify-email)

Waiting for verification message
Resend verification email button
Auto-redirect after verification


2. Main Application Pages
Home/Chat List Page (/chats)
Layout:

Top Bar:

App logo/name
Search icon
New chat button (+ icon)
Profile menu dropdown
Settings icon


Sidebar (Desktop) / Full Screen (Mobile):

Tabs: All Chats | Groups | Archived
Search bar
Active chats list with:

Profile picture
User/group name
Last message preview (truncated)
Timestamp
Unread count badge
Online status dot
Pinned icon


"New Story" button at top


Main Area (Desktop) / Hidden (Mobile):

Welcome screen when no chat selected
Selected chat view



Functionality:

Real-time chat list updates via Supabase Realtime
Sort by: Recent, Unread, Pinned
Swipe to archive (mobile)
Long press for options (mobile)
Pull to refresh
Infinite scroll for chat history
Search across all chats

Mobile Behavior:

Full-screen chat list
Tap chat to navigate to chat page
Back button returns to list
Bottom navigation bar

Individual Chat Page (/chats/[userId])
Layout:

Header:

Back button (mobile)
User profile picture (clickable)
User name
Online status / Last seen
Menu (⋮) with options:

View profile
Mute notifications
Clear chat
Block user
Delete chat




Message Area:

Date separators
Message bubbles:

Sent (right, primary color)
Received (left, grey)


Timestamp below message
Read receipts (✓✓ blue when read)
Emoji reactions below bubble
Reply indicator
Deleted message placeholder


Input Area:

Emoji picker button
Text input field
Attachment button (📎)
Send button (only visible when text entered)
Voice recording button (future)



Functionality:

Real-time messaging via Supabase Realtime
Typing indicators ("User is typing...")
Message delivery status (sent ✓, delivered ✓✓, read ✓✓ blue)
Image/file upload to Supabase Storage
Image preview in chat
Emoji picker integration
React to messages with emojis
Reply to specific messages
Copy message text
Delete message (for me / for everyone)
Forward messages
Long press message for options (mobile)
Auto-scroll to bottom on new message
Scroll up to load older messages (infinite scroll)
Message search within chat
Link preview generation
Image gallery view

Mobile Optimizations:

Full-screen view
Keyboard handling
Image upload from camera/gallery
Haptic feedback

Group Chat Page (/chats/group/[groupId])
Additional Header Info:

Group icon
Group name
Member count ("X participants")

Group-Specific Features:

Create group modal:

Group name (required)
Group icon (optional)
Select members (search users)
Create button


Add members
Remove members (admin only)
Leave group
Make/remove admin
Change group name (admin only)
Change group icon (admin only)
Member list view with admin badges
@mention autocomplete
Admin-only message mode toggle

Functionality:

Unlimited group size
Multiple admins support
Group notifications settings
Group description

Stories Page (/stories)
Layout:

Your Story Section:

Large circular avatar with + icon
"Add to your story" text
View count if story exists


Stories Feed:

Horizontal scrollable row
Story circles with gradient ring (viewed = grey ring)
User name below circle
Timestamp


Story Viewer (Fullscreen):

Full-screen media display
Progress bars at top
User info (avatar, name, time)
Tap left/right to navigate
Swipe up to reply
View list button
Delete button (own story)



Functionality:

Upload image/video from gallery or camera
Add text/emoji overlays
24-hour auto-delete (Supabase Function)
View count tracking
Viewer list
Reply to stories (creates chat)
Privacy settings:

Everyone
Contacts only
Specific contacts
Everyone except...


Story notifications

Profile Page (/profile or /profile/[userId])
Own Profile:

Large profile picture (editable)
Full name (editable)
About text (editable, 139 char limit)
Email (display only)
Date of birth (display only)
Gender (display only)
Member since date

Edit Mode:

Change profile picture (upload to Supabase Storage)
Edit name
Edit about
Save/Cancel buttons

Other User Profile:

View-only mode
Profile picture
Name
About text
"Send Message" button
"Block User" button
Shared groups display

Functionality:

Image upload with crop/resize
Real-time updates
Profile picture preview
View full-size profile picture

Settings Page (/settings)
Navigation Tabs/Sections:

Account Settings

Email (display only)
Change password
Delete account (with confirmation)
Account info (member since, user ID)


Privacy Settings

Last seen: Everyone / Contacts / Nobody
Profile photo: Everyone / Contacts / Nobody
About: Everyone / Contacts / Nobody
Stories: Everyone / Contacts / Nobody / Contacts except...
Read receipts toggle
Blocked users list (view/unblock)


Notifications

Message notifications toggle
Story notifications toggle
Group message notifications
Sound toggle
Desktop notifications (if applicable)


Appearance

Theme: Light / Dark / System
Chat wallpaper selector
Font size: Small / Medium / Large
Message bubble style


Data & Storage

Storage usage breakdown
Clear cache
Auto-download media settings
Network usage stats


Help & Support

FAQ section
Contact support
App version
Terms of service
Privacy policy



Mobile Layout:

List-based navigation
Each section opens new page
Back navigation

Desktop Layout:

Sidebar with sections
Content area for settings

New Chat/Contact Selection (/new-chat)
Layout:

Search bar at top
"New Group" option
User list below:

Profile picture
Full name
Last seen status
Online indicator



Functionality:

Search users by name or email
Real-time search results
Tap to start chat
Alphabetical sorting
Recent contacts at top

New Group Page (/new-group)
Step 1: Select Members

Search bar
Selected members chips at top
User list with checkboxes
Next button

Step 2: Group Info

Group icon upload
Group name input
Create group button


3. Admin Pages
Admin Dashboard (/admin)
Access Control:

Only accessible to admin users
Redirect non-admins to /chats

Metrics Dashboard:

Overview Cards:

Total Users (with growth indicator)
Active Users Today
Total Messages Sent
Active Chats
Total Groups
Stories Posted Today


Charts (using MUI Charts or Recharts):

User growth over time (line chart)
Daily active users (bar chart)
Message volume by day (area chart)
New signups per day (line chart)


Recent Activity:

Latest user signups (list)
Most active users
Most active groups



Functionality:

Real-time stat updates
Export data (CSV)
Date range filters

User Management (/admin/users)
Layout:

Search/filter bar
User table with columns:

Profile Picture
Full Name
Email
Gender
Joined Date
Last Seen
Status (Active/Blocked)
Actions



Actions:

View user details (opens modal)
Block/Unblock user
Delete user (with confirmation)
Make/Remove admin

User Details Modal:

Full profile info
Account statistics:

Total messages sent
Groups joined
Stories posted
Account age


Activity log
Block/Delete buttons

Functionality:

Pagination (50 users per page)
Advanced search (name, email, gender, date range)
Bulk actions (block/unblock multiple)
Sort by: Name, Join Date, Last Seen
Filter: Active, Blocked, Admins

System Logs (/admin/logs)
Activity Types:

User signups
User deletions
Message deletions
Group creations
Blocks/Unblocks
Admin actions

Layout:

Filter by type, date range, user
Log table:

Timestamp
Type
User
Action
Details



Functionality:

Real-time log updates
Export logs
Search logs

Content Moderation (/admin/moderation)
Features:

Reported messages queue
Reported users queue
Review and take action
Ban/warn users
Delete inappropriate content


Database Schema (Supabase PostgreSQL)
Tables:
users (extends Supabase auth.users)
sql- id (UUID, primary key, references auth.users)
- full_name (TEXT)
- email (TEXT, unique)
- gender (TEXT)
- date_of_birth (DATE)
- profile_picture_url (TEXT)
- about_text (TEXT, max 139 chars)
- is_admin (BOOLEAN, default false)
- is_blocked (BOOLEAN, default false)
- is_online (BOOLEAN, default false)
- last_seen (TIMESTAMP WITH TIME ZONE)
- created_at (TIMESTAMP WITH TIME ZONE, default now())
- updated_at (TIMESTAMP WITH TIME ZONE, default now())
chats
sql- id (UUID, primary key, default uuid_generate_v4())
- is_group (BOOLEAN, default false)
- group_name (TEXT, nullable)
- group_icon_url (TEXT, nullable)
- created_by (UUID, references users.id)
- created_at (TIMESTAMP WITH TIME ZONE, default now())
- updated_at (TIMESTAMP WITH TIME ZONE, default now())
chat_participants
sql- id (UUID, primary key, default uuid_generate_v4())
- chat_id (UUID, references chats.id, on delete cascade)
- user_id (UUID, references users.id, on delete cascade)
- is_admin (BOOLEAN, default false, for groups)
- joined_at (TIMESTAMP WITH TIME ZONE, default now())
- last_read_at (TIMESTAMP WITH TIME ZONE)
- is_muted (BOOLEAN, default false)
- unique(chat_id, user_id)
messages
sql- id (UUID, primary key, default uuid_generate_v4())
- chat_id (UUID, references chats.id, on delete cascade)
- sender_id (UUID, references users.id, on delete set null)
- content_text (TEXT)
- message_type (TEXT, enum: 'text', 'image', 'file')
- file_url (TEXT, nullable)
- file_name (TEXT, nullable)
- file_size (INTEGER, nullable)
- reply_to_message_id (UUID, references messages.id, nullable)
- is_deleted (BOOLEAN, default false)
- deleted_for (UUID[], array of user IDs)
- created_at (TIMESTAMP WITH TIME ZONE, default now())
- updated_at (TIMESTAMP WITH TIME ZONE, default now())
message_status
sql- id (UUID, primary key, default uuid_generate_v4())
- message_id (UUID, references messages.id, on delete cascade)
- user_id (UUID, references users.id, on delete cascade)
- is_delivered (BOOLEAN, default false)
- is_read (BOOLEAN, default false)
- delivered_at (TIMESTAMP WITH TIME ZONE)
- read_at (TIMESTAMP WITH TIME ZONE)
- unique(message_id, user_id)
stories
sql- id (UUID, primary key, default uuid_generate_v4())
- user_id (UUID, references users.id, on delete cascade)
- media_url (TEXT)
- media_type (TEXT, enum: 'image', 'video')
- caption (TEXT, nullable)
- created_at (TIMESTAMP WITH TIME ZONE, default now())
- expires_at (TIMESTAMP WITH TIME ZONE, default now() + interval '24 hours')
story_views
sql- id (UUID, primary key, default uuid_generate_v4())
- story_id (UUID, references stories.id, on delete cascade)
- viewer_id (UUID, references users.id, on delete cascade)
- viewed_at (TIMESTAMP WITH TIME ZONE, default now())
- unique(story_id, viewer_id)
reactions
sql- id (UUID, primary key, default uuid_generate_v4())
- message_id (UUID, references messages.id, on delete cascade)
- user_id (UUID, references users.id, on delete cascade)
- emoji (TEXT)
- created_at (TIMESTAMP WITH TIME ZONE, default now())
- unique(message_id, user_id, emoji)
blocked_users
sql- id (UUID, primary key, default uuid_generate_v4())
- blocker_id (UUID, references users.id, on delete cascade)
- blocked_id (UUID, references users.id, on delete cascade)
- created_at (TIMESTAMP WITH TIME ZONE, default now())
- unique(blocker_id, blocked_id)
typing_indicators
sql- id (UUID, primary key, default uuid_generate_v4())
- chat_id (UUID, references chats.id, on delete cascade)
- user_id (UUID, references users.id, on delete cascade)
- is_typing (BOOLEAN, default false)
- updated_at (TIMESTAMP WITH TIME ZONE, default now())
- unique(chat_id, user_id)

Supabase Configuration
Storage Buckets:

profile-pictures

Public bucket
Max file size: 5MB
Allowed types: image/jpeg, image/png, image/webp
File naming: {user_id}/{timestamp}.{ext}


chat-media

Public bucket
Max file size: 10MB
Allowed types: images, videos, documents
File naming: {chat_id}/{message_id}/{filename}


story-media

Public bucket
Max file size: 10MB
Allowed types: image/jpeg, image/png, image/webp, video/mp4
File naming: {user_id}/{story_id}.{ext}


group-icons

Public bucket
Max file size: 2MB
Allowed types: image/jpeg, image/png, image/webp
File naming: {group_id}/{timestamp}.{ext}



Row Level Security (RLS) Policies:
users table:

SELECT: Public (anyone can view user profiles)
INSERT: Authenticated users only
UPDATE: Own record only OR admin
DELETE: Admin only

chats table:

SELECT: Participants only
INSERT: Authenticated users
UPDATE: Group admins or chat participants
DELETE: Created by user OR admin

messages table:

SELECT: Chat participants only
INSERT: Chat participants only
UPDATE: Sender only (for edit/delete)
DELETE: Sender OR admin

stories table:

SELECT: Based on privacy settings
INSERT: Authenticated users (own stories)
UPDATE: Own stories only
DELETE: Own stories OR admin

Realtime Subscriptions:
Channels to subscribe:

chats:{userId} - User's chat list updates
messages:{chatId} - Messages in specific chat
typing:{chatId} - Typing indicators
online_status - User online/offline status
stories - New stories from contacts

Supabase Edge Functions:

delete-expired-stories

Cron job (runs every hour)
Deletes stories older than 24 hours
Removes associated media from storage


update-last-seen

Triggered on user activity
Updates last_seen timestamp


send-notification-email

Sends email notifications for important events
Welcome email, password reset, etc.




UI/UX Design Guidelines
Design Principles:

Minimal & Modern: Clean interfaces, ample whitespace
No Gradients: Solid colors only
Mobile-First: Optimized for small screens first
Accessibility: WCAG 2.1 AA compliant
Fast & Responsive: Optimistic UI updates

Color Scheme (WhatsApp-inspired):
Light Mode:

Primary: #00A884 (green)
Primary Dark: #008069
Background: #FFFFFF
Surface: #F0F2F5
Message Sent: #D9FDD3
Message Received: #FFFFFF
Text Primary: #111B21
Text Secondary: #667781
Border: #E9EDEF
Online Status: #25D366

Dark Mode:

Primary: #00A884
Primary Dark: #008069
Background: #0B141A
Surface: #202C33
Message Sent: #005C4B
Message Received: #202C33
Text Primary: #E9EDEF
Text Secondary: #8696A0
Border: #2A3942
Online Status: #25D366

Typography (Material-UI):

Font Family: Roboto, Helvetica, Arial, sans-serif
Headings: 500 weight
Body: 400 weight
Small text: 300 weight

Spacing:

Base unit: 8px
Small: 8px
Medium: 16px
Large: 24px
XLarge: 32px

Component Specifications:
Chat Bubble:

Border radius: 8px
Padding: 8px 12px
Max width: 65% (mobile), 60% (desktop)
Shadow: subtle elevation

Avatar:

Size: 40px (list), 48px (chat header), 200px (profile)
Border radius: 50%
Default: Initials with colored background

Message Input:

Border radius: 24px
Padding: 12px 16px
Min height: 40px
Max height: 120px (auto-expand)

Buttons:

Primary: Contained, primary color
Secondary: Outlined
Icon buttons: 40px × 40px touch target

Responsive Breakpoints:
javascriptxs: 0px      // Mobile portrait
sm: 600px    // Mobile landscape
md: 900px    // Tablet
lg: 1200px   // Desktop
xl: 1536px   // Large desktop
Mobile-Specific Features:

Bottom navigation (Chats, Stories, Settings)
Swipe gestures (back, delete, archive)
Pull-to-refresh on chat list
Haptic feedback on interactions
Native share sheet integration
Camera integration for stories
Mobile-optimized modals (slide up from bottom)
Safe area handling (notch support)

Desktop Layout:

Three-column layout: Sidebar | Chat List | Active Chat
Persistent navigation
Keyboard shortcuts
Hover states on interactive elements


Real-time Features via Supabase
Realtime Channels:
1. Chat List Updates:
javascriptsupabase
  .channel('chat-list')
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'messages',
    filter: `chat_id=in.(${userChatIds})`
  }, handleNewMessage)
  .subscribe()
2. Messages in Chat:
javascriptsupabase
  .channel(`chat-${chatId}`)
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'messages',
    filter: `chat_id=eq.${chatId}`
  }, handleNewMessage)
  .subscribe()
3. Typing Indicators:
javascriptsupabase
  .channel(`typing-${chatId}`)
  .on('presence', { event: 'sync' }, () => {
    // Handle typing users
  })
  .subscribe()
4. Online Status:
javascriptsupabase
  .channel('online-users')
  .on('presence', { event: 'sync' }, () => {
    // Update online status
  })
  .subscribe()
5. Stories:
javascriptsupabase
  .channel('stories')
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'stories'
  }, handleNewStory)
  .subscribe()
```

---

## Security & Privacy

### Authentication Security:
- Supabase Auth handles password hashing
- Email verification required
- Password reset via email
- Session management with JWT tokens
- Refresh token rotation

### Data Security:
- Row Level Security (RLS) on all tables
- Secure file uploads to Supabase Storage
- Input sanitization on all user inputs
- XSS protection
- CSRF protection via Supabase client

### Privacy Features:
- User blocking
- Configurable privacy settings
- Last seen privacy
- Profile picture privacy
- Story privacy controls
- Message deletion (for everyone)
- Account deletion (with data cleanup)

### Rate Limiting:
- Supabase built-in rate limiting
- Message send rate limit (10 messages/second)
- Story upload limit (5 stories/day)
- Profile update limit (10 updates/hour)

---

## Performance Optimizations

### Frontend:
- Next.js Image component for optimized images
- Lazy loading for chat history
- Virtual scrolling for long message lists
- Debounced search inputs
- Optimistic UI updates
- Service Worker for offline support
- Code splitting by route

### Backend (Supabase):
- Database indexes on frequently queried columns
- Materialized views for analytics
- Connection pooling
- CDN for static assets (Vercel Edge Network)

### Caching Strategy:
- Browser cache for profile pictures
- React Query for data caching
- Stale-while-revalidate for user profiles
- Cache invalidation on mutations

---

## Deployment (Vercel)

### Environment Variables:
```
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
Build Configuration:

Framework Preset: Next.js
Build Command: npm run build
Output Directory: .next
Install Command: npm install

Vercel Features to Use:

Edge Functions for API routes
Image Optimization
Analytics
Web Vitals monitoring
Preview deployments


Initial Setup Flow
First Time Setup:

Deploy to Vercel
Set up Supabase project
Run database migrations
Configure storage buckets
Set up RLS policies
Configure auth providers
Deploy edge functions
First user registration automatically becomes admin

Admin Initial Access:

First registered user gets is_admin = true
Can access /admin routes immediately
Can promote other users to admin


Testing Strategy
Unit Tests:

Component testing (React Testing Library)
Utility function tests
Form validation tests

Integration Tests:

Auth flow
Message sending/receiving
Real-time updates
File uploads

E2E Tests (Playwright):

Complete user journey
Chat creation and messaging
Story posting
Admin functions
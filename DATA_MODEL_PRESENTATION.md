# SmartSpot Community - Data Model & Architecture Presentation

**Version:** 1.0  
**Date:** November 24, 2025  
**Purpose:** Visual presentation of the SmartSpot Community data model and system architecture

---

## 📊 Overview

This document provides a comprehensive visual presentation of the SmartSpot Community platform's data model, system architecture, and user flows. It serves as a reference for developers, stakeholders, and anyone seeking to understand how the platform is structured.

---

## 🗄️ Data Model

### Entity Relationship Diagram

![Data Model Diagram](./data_model_diagram.png)

### Core Entities Summary

| Entity | Purpose | Key Relationships |
|--------|---------|-------------------|
| **User** | Community members with authentication | Creates Posts, Comments, Topics; Belongs to Groups |
| **Group** | Private communities for content isolation | Has Members, Posts, Topics, Invitations |
| **GroupMember** | Junction table for group membership | Links Users to Groups with roles |
| **Post** | Main content type (text + images) | Belongs to Group/Topic; Has Comments |
| **Topic** | Discussion threads within groups | Belongs to Group; Contains Posts |
| **Comment** | Responses to posts | Belongs to Post; Created by User |
| **Invitation** | Token-based group invitations | Links to Group; Sent by User |
| **TopicSubscription** | Email notification preferences for topics | Links User to Topic |
| **GroupSubscription** | Email notification preferences for groups | Links User to Group |

### Key Design Patterns

#### **1. Multi-Tenancy via Groups**
- Each group is an isolated community
- Users only see content from groups they're members of
- Content (posts, topics) is scoped to specific groups

#### **2. Hierarchical Content Organization**
```
Group
├── Posts (general group feed)
└── Topics
    └── Posts (topic-specific feed)
```

#### **3. Subscription Model**
- Users can subscribe to entire groups
- Users can subscribe to specific topics within groups
- Subscriptions control email notification delivery

#### **4. Role-Based Access Control**
- GroupMember.role: "ADMIN" or "MEMBER"
- Admins can manage group settings
- Topic creators can edit/delete their topics
- HubSpot admins have elevated permissions

---

## 🏗️ System Architecture

### Architecture Diagram

![System Architecture Diagram](./system_architecture_diagram.png)

### Component Breakdown

#### **Layer 1: HubSpot Platform**
- **HubSpot CRM**: Source of truth for contact data
- **CRM Card Extension**: UI for sending invitations from contact records
- **Settings Page Extension**: Admin interface for group management (planned)
- **Timeline Events**: Activity logging back to HubSpot (planned)

**Integration Method**: HubSpot API with Private App Access Token

#### **Layer 2: SmartSpot Backend**
- **Technology**: Node.js + Express.js
- **Database**: SQLite (dev) / PostgreSQL (production) via Prisma ORM
- **Authentication**: JWT tokens + bcrypt password hashing
- **Key Services**:
  - Authentication & authorization
  - Group & membership management
  - Post & comment CRUD operations
  - Topic management
  - Invitation generation & verification
  - Email notifications (stubbed, ready for SendGrid/Mailgun)
  - HubSpot API integration

**API Style**: RESTful JSON API with JWT bearer token authentication

#### **Layer 3: Frontend Application**
- **Technology**: React 18 + Vite
- **Routing**: React Router v6
- **State Management**: React hooks (useState, useEffect)
- **Key Features**:
  - Email/password + Google OAuth login
  - Community feed with real-time updates
  - Topic browsing and discussion
  - Member directory
  - Post creation with image upload
  - Comment threads

**Communication**: REST API calls with JWT in Authorization header

#### **External Services**
- **Google OAuth**: Social login integration
- **Email Service**: SendGrid/Mailgun (planned) for notifications
- **HubSpot API**: Bidirectional contact and activity sync

---

## 👥 User Flows

### Complete User Journey

![User Flow Diagram](./user_flow_diagram.png)

### Flow Descriptions

#### **Flow 1: Invitation (HubSpot → User)**
1. HubSpot admin opens a contact record
2. Admin uses CRM card to select a group
3. Admin clicks "Send Invitation"
4. Backend generates unique token and invitation link
5. Email sent to contact (currently logged to console)

**Technical Details**:
- Token: 32-byte random hex string
- Expiration: 7 days from creation
- Status: PENDING → ACCEPTED (or EXPIRED)

#### **Flow 2: Registration (User Onboarding)**
1. Contact receives invitation email
2. Clicks invitation link with token
3. Lands on registration page (email pre-filled)
4. Sets name and password
5. Backend creates User + GroupMember records
6. User automatically logged in with JWT token
7. Redirected to community feed

**Technical Details**:
- Password hashed with bcrypt (10 salt rounds)
- JWT token issued (24-hour expiration)
- HubSpot contact ID linked to user record

#### **Flow 3: Engagement (Daily Usage)**
1. User logs in and views community feed
2. User can:
   - **Create Posts**: Text + optional image in group or topic
   - **Browse Topics**: View all topics in their groups
   - **View Topic Feed**: See posts within a specific topic
   - **Subscribe to Topics**: Enable email notifications
   - **Comment on Posts**: Participate in discussions
   - **View Members**: See other group members

**Technical Details**:
- Feed shows posts from all user's groups
- Topic feed shows posts from specific topic only
- Real-time updates via React state management

#### **Flow 4: Notifications (Future)**
1. New activity occurs in subscribed topic/group
2. Email notification sent to subscribers
3. User clicks link in email
4. Returns to platform to engage

**Technical Details** (Planned):
- Batch notifications (digest emails)
- Unsubscribe links in emails
- Notification preferences UI

---

## 🔐 Security Model

### Authentication Flow

```
1. User submits credentials (email + password)
2. Backend verifies password hash
3. Backend generates JWT token with payload:
   {
     userId: 123,
     email: "user@example.com",
     exp: timestamp + 24h
   }
4. Frontend stores token in localStorage
5. All API requests include: Authorization: Bearer <token>
6. Backend middleware verifies token on each request
```

### Authorization Rules

| Action | Required Permission |
|--------|-------------------|
| View group content | Group membership |
| Create post in group | Group membership |
| Create topic | Group membership |
| Edit/delete topic | Topic creator OR HubSpot admin |
| View topic | Group membership |
| Subscribe to topic | Group membership |
| Send invitation | HubSpot admin (via CRM card) |
| Manage group settings | Group admin role |

### Data Isolation

- **Group Level**: Users can only access groups they're members of
- **Topic Level**: Topics inherit group access control
- **Post Level**: Posts inherit group/topic access control
- **Comment Level**: Comments inherit post access control

---

## 📡 API Endpoints Reference

### Authentication
```
POST   /api/auth/register          Register new user
POST   /api/auth/login             Login with email/password
GET    /oauth/google               Initiate Google OAuth
GET    /oauth/google/callback      Handle OAuth callback
```

### Groups
```
GET    /api/groups                 List all groups
POST   /api/groups                 Create new group (admin)
GET    /api/groups/:id             Get group details
GET    /api/groups/:id/members     List group members
```

### Invitations
```
POST   /api/invitations            Send invitation
GET    /api/invitations/verify     Verify invitation token
POST   /api/invitations/accept     Accept invitation
```

### Posts
```
GET    /api/posts/feed             Get user's feed
POST   /api/posts                  Create new post
GET    /api/posts/:id              Get post details
POST   /api/posts/:id/comments     Add comment
GET    /api/posts/:id/comments     Get comments
```

### Topics
```
GET    /api/topics?groupId=X       List topics in group
POST   /api/topics                 Create new topic
GET    /api/topics/:id             Get topic details
GET    /api/topics/:id/posts       Get posts in topic
PUT    /api/topics/:id             Update topic
DELETE /api/topics/:id             Delete topic
POST   /api/topics/:id/subscribe   Subscribe to topic
DELETE /api/topics/:id/subscribe   Unsubscribe
```

---

## 🔄 Data Flow Examples

### Example 1: Creating a Post in a Topic

```
1. Frontend: User types post content in topic feed
2. Frontend: POST /api/topics/5/posts
   Body: {
     content: "Great discussion!",
     imageUrl: "https://..."
   }
   Headers: { Authorization: "Bearer <jwt>" }

3. Backend: Verify JWT token → extract userId
4. Backend: Verify user is member of topic's group
5. Backend: Create Post record:
   {
     content: "Great discussion!",
     imageUrl: "https://...",
     authorId: userId,
     groupId: topic.groupId,
     topicId: 5
   }

6. Backend: Return created post with author details
7. Frontend: Add post to topic feed UI
8. Backend: (Future) Send notifications to topic subscribers
```

### Example 2: Accepting an Invitation

```
1. User clicks: http://localhost:5173/accept-invite?token=abc123...

2. Frontend: GET /api/invitations/verify?token=abc123...
3. Backend: Find invitation by token
4. Backend: Check if expired (expiresAt < now)
5. Backend: Return invitation details (email, groupName)

6. Frontend: Display registration form with pre-filled email
7. User: Enters name and password
8. Frontend: POST /api/invitations/accept
   Body: {
     token: "abc123...",
     name: "John Doe",
     password: "securepass"
   }

9. Backend: Verify token again
10. Backend: Hash password with bcrypt
11. Backend: Create User record
12. Backend: Create GroupMember record (userId, groupId, role: "MEMBER")
13. Backend: Update invitation status to "ACCEPTED"
14. Backend: Generate JWT token
15. Backend: Return { token, user }

16. Frontend: Store JWT in localStorage
17. Frontend: Redirect to /feed
```

---

## 📈 Scalability Considerations

### Current Limitations (SQLite)
- Single-file database (no horizontal scaling)
- Limited concurrent writes
- No connection pooling
- Suitable for: < 1000 users, < 10,000 posts

### Migration Path to PostgreSQL

```sql
-- Prisma makes this seamless:
-- 1. Update datasource in schema.prisma:
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

-- 2. Run migration:
npx prisma migrate dev

-- 3. Deploy to managed PostgreSQL (AWS RDS, Heroku, etc.)
```

### Performance Optimizations (Future)

#### **Database Level**
- Add indexes on frequently queried fields:
  - `Post.groupId`, `Post.topicId`, `Post.createdAt`
  - `GroupMember.userId`, `GroupMember.groupId`
  - `Comment.postId`
- Implement database connection pooling (PgBouncer)
- Use read replicas for feed queries

#### **Application Level**
- Cache group memberships in Redis (reduce DB queries)
- Implement pagination for feeds (currently loads all posts)
- Use CDN for image uploads
- Implement rate limiting per user/IP

#### **Frontend Level**
- Implement virtual scrolling for long feeds
- Lazy load images with placeholders
- Code split by route (already done with Vite)
- Implement optimistic UI updates

---

## 🧪 Testing Strategy

### Critical Test Scenarios

#### **1. Invitation Flow**
```
✓ Admin can send invitation from HubSpot CRM card
✓ Invitation email contains valid token
✓ Token expires after 7 days
✓ Expired token shows error message
✓ Valid token allows registration
✓ Registration creates user + group membership
✓ User can login after registration
```

#### **2. Access Control**
```
✓ User can only see posts from their groups
✓ User cannot access topics from groups they're not in
✓ Non-members get 403 error when accessing group content
✓ Only topic creator can edit/delete topic
✓ Group admins can manage group settings
```

#### **3. Content Creation**
```
✓ User can create post in their group
✓ User can create post in topic within their group
✓ Post appears in correct feed (group or topic)
✓ User can comment on posts
✓ Comments appear in correct order (chronological)
```

#### **4. Subscriptions**
```
✓ User can subscribe to topic
✓ User can unsubscribe from topic
✓ Duplicate subscriptions are prevented
✓ Subscriptions persist across sessions
```

---

## 🚀 Deployment Architecture (Production)

### Recommended Stack

```
┌─────────────────────────────────────────┐
│         Cloudflare / CDN                │
│  (Static assets, DDoS protection)       │
└─────────────────────────────────────────┘
                    │
        ┌───────────┴───────────┐
        │                       │
┌───────▼────────┐    ┌────────▼─────────┐
│   Vercel       │    │   Railway        │
│   (Frontend)   │    │   (Backend API)  │
│   React Build  │    │   Node.js        │
└────────────────┘    └──────────────────┘
                              │
                    ┌─────────┴─────────┐
                    │                   │
          ┌─────────▼────────┐  ┌──────▼────────┐
          │  PostgreSQL      │  │  Redis        │
          │  (Managed DB)    │  │  (Cache)      │
          │  AWS RDS/Heroku  │  │  Upstash      │
          └──────────────────┘  └───────────────┘
```

### Environment Configuration

#### **Frontend (Vercel)**
```bash
VITE_API_URL=https://api.smartspot.com
VITE_GOOGLE_CLIENT_ID=your-google-client-id
```

#### **Backend (Railway)**
```bash
DATABASE_URL=postgresql://user:pass@host:5432/db
REDIS_URL=redis://user:pass@host:6379
JWT_SECRET=your-production-secret
HUBSPOT_ACCESS_TOKEN=your-hubspot-token
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
FRONTEND_URL=https://community.smartspot.com
SENDGRID_API_KEY=your-sendgrid-key
```

---

## 📚 Additional Resources

### Documentation
- **Setup Guide**: See `README.md`
- **Testing Guide**: See `TESTING_GUIDE.md`
- **Product Requirements**: See `PRD.md`
- **Database Schema**: See `backend/prisma/schema.prisma`

### External References
- [HubSpot API Documentation](https://developers.hubspot.com/docs/api/overview)
- [HubSpot UI Extensions Guide](https://developers.hubspot.com/docs/platform/ui-extensions-overview)
- [Prisma Documentation](https://www.prisma.io/docs)
- [React Documentation](https://react.dev)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)

---

## 🎯 Quick Reference

### Database Schema Location
```bash
c:\Projects\smartspot-community\backend\prisma\schema.prisma
```

### View Database in GUI
```bash
cd c:\Projects\smartspot-community\backend
npx prisma studio
# Opens at http://localhost:5555
```

### Generate ERD from Prisma
```bash
npx prisma generate
npx prisma-erd-generator
```

### API Base URL (Development)
```
http://localhost:3000/api
```

### Frontend URL (Development)
```
http://localhost:5173
```

---

**Last Updated**: November 24, 2025  
**Maintained By**: SmartSpot Development Team  
**Questions?**: Refer to PRD.md or TESTING_GUIDE.md

# SmartSpot Community - Product Requirements Document (PRD)

**Version:** 1.0  
**Last Updated:** November 24, 2025  
**Product Owner:** SmartSpot Team  
**Status:** Active Development

---

## 1. Executive Summary

### 1.1 Product Vision
SmartSpot Community is a HubSpot-integrated community platform that enables businesses to build, manage, and engage with private communities directly from their CRM. The platform bridges the gap between customer relationship management and community engagement by allowing seamless invitation workflows, group-based discussions, and activity tracking.

### 1.2 Product Goals
- **Seamless HubSpot Integration**: Enable community invitations directly from HubSpot contact records
- **Private Group Communities**: Support multiple isolated communities with role-based access
- **Engagement Tracking**: Sync community activity back to HubSpot for comprehensive customer insights
- **Topic-Based Discussions**: Organize conversations within groups using topics and threads
- **Email Notifications**: Keep members engaged with subscription-based email updates

### 1.3 Target Users
- **Primary**: B2B companies using HubSpot CRM who want to build customer communities
- **Secondary**: Community managers, customer success teams, and marketing teams
- **End Users**: Invited customers, partners, and stakeholders

---

## 2. Product Overview

### 2.1 Core Components

#### **Backend API** (Node.js + Express + Prisma)
- RESTful API for all community operations
- SQLite database (Prisma ORM)
- JWT-based authentication
- HubSpot API integration
- Email notification service

#### **Frontend Web App** (React + Vite)
- Modern, responsive community interface
- User authentication (email/password + Google OAuth)
- Real-time feed updates
- Topic and post management
- Member directory

#### **HubSpot Extensions**
- CRM Card: Invitation management on contact records
- Settings Page: Community group administration
- Timeline Events: Activity sync back to HubSpot

### 2.2 Technology Stack
- **Backend**: Node.js, Express, Prisma ORM, SQLite
- **Frontend**: React, Vite, React Router
- **Integration**: HubSpot API, HubSpot UI Extensions
- **Authentication**: JWT, Google OAuth 2.0
- **Deployment**: Local development (production-ready architecture)

---

## 3. Data Model

### 3.1 Core Entities

#### **User**
The central entity representing community members.
- **Fields**: id, email, password, googleId, name, avatarUrl, hubspotContactId
- **Purpose**: Stores user credentials and profile information
- **HubSpot Link**: `hubspotContactId` connects to HubSpot contacts

#### **Group**
Private communities that isolate content and members.
- **Fields**: id, name, description, imageUrl
- **Purpose**: Organize users into separate communities
- **Access Control**: Users only see content from groups they're members of

#### **GroupMember**
Junction table managing group membership and roles.
- **Fields**: id, userId, groupId, role, joinedAt
- **Roles**: ADMIN, MEMBER
- **Purpose**: Define who belongs to which groups and their permissions

#### **Post**
Content created by users within groups or topics.
- **Fields**: id, content, imageUrl, authorId, groupId, topicId
- **Scope**: Can belong to a group (general feed) or a specific topic
- **Purpose**: Main content type for community discussions

#### **Topic**
Sub-sections within groups for organized discussions.
- **Fields**: id, name, description, groupId, creatorId
- **Purpose**: Organize posts into specific discussion threads
- **Access Control**: Only group members can view/access topics

#### **Comment**
Responses to posts enabling threaded discussions.
- **Fields**: id, content, authorId, postId
- **Purpose**: Enable conversations on posts

#### **Invitation**
Token-based invitations to join groups.
- **Fields**: id, token, email, groupId, status, expiresAt, inviterId
- **Status**: PENDING, ACCEPTED, EXPIRED
- **Purpose**: Secure, trackable invitation workflow

#### **TopicSubscription**
User subscriptions to specific topics for email notifications.
- **Fields**: id, userId, topicId
- **Purpose**: Manage email notification preferences per topic

#### **GroupSubscription**
User subscriptions to entire groups for email notifications.
- **Fields**: id, userId, groupId
- **Purpose**: Manage email notification preferences per group

### 3.2 Relationships
See the attached **Data Model Diagram** for a visual representation of all entity relationships.

---

## 4. Features & Functionality

### 4.1 User Management

#### **Registration & Authentication**
- ✅ **Email/Password Registration**: Via invitation links
- ✅ **Google OAuth Login**: Social authentication option
- ✅ **JWT Token Authentication**: Secure session management
- ✅ **HubSpot Contact Linking**: Automatic association with CRM contacts

#### **User Profiles**
- ✅ Name and avatar display
- ✅ Email verification via invitation
- 🔄 Profile editing (future enhancement)
- 🔄 Activity history (future enhancement)

### 4.2 Group Management

#### **Group Creation & Administration**
- ✅ **Create Groups**: Via API (admin-only)
- ✅ **Group Metadata**: Name, description, image
- 🔄 **Group Settings UI**: Frontend admin panel (planned)
- 🔄 **Group Discovery**: Public/private group settings (planned)

#### **Group Membership**
- ✅ **Invitation-Based Joining**: Secure token-based invitations
- ✅ **Role Management**: ADMIN and MEMBER roles
- ✅ **Member Directory**: View all group members
- ✅ **Access Control**: Content isolation per group

### 4.3 Content Management

#### **Posts**
- ✅ **Create Posts**: Text content with optional images
- ✅ **Group-Level Posts**: General group feed
- ✅ **Topic-Level Posts**: Posts within specific topics
- ✅ **Post Feed**: Chronological display of posts
- ✅ **Author Attribution**: Name, avatar, timestamp
- 🔄 **Post Editing/Deletion**: (planned)
- 🔄 **Rich Media**: Video, files, embeds (planned)

#### **Topics**
- ✅ **Create Topics**: Group members can create discussion topics
- ✅ **Topic Feed**: Dedicated view for topic posts
- ✅ **Topic Metadata**: Name and description
- ✅ **Access Control**: Only creators and HubSpot admins can manage topics
- ✅ **Topic Listing**: Browse all topics in a group

#### **Comments**
- ✅ **Comment on Posts**: Threaded discussions
- ✅ **Comment Display**: Author, content, timestamp
- ✅ **Real-time Updates**: New comments appear immediately
- 🔄 **Comment Editing/Deletion**: (planned)
- 🔄 **Nested Replies**: Multi-level threading (planned)

### 4.4 HubSpot Integration

#### **CRM Card**
- ✅ **Contact Record Display**: Shows on all contact pages
- ✅ **Group Selection**: Dropdown of available groups
- ✅ **Send Invitation**: One-click invitation from CRM
- ✅ **Status Display**: Shows invitation status
- 🔄 **Membership Display**: Show which groups contact belongs to (planned)

#### **Settings Page**
- 🔄 **Group Management**: Create/edit groups from HubSpot (planned)
- 🔄 **Bulk Invitations**: Invite multiple contacts (planned)
- 🔄 **Analytics Dashboard**: Community engagement metrics (planned)

#### **Timeline Events**
- 🔄 **Activity Sync**: Log community posts to contact timeline (stubbed)
- 🔄 **Engagement Tracking**: Track comments, posts, logins (planned)
- 🔄 **Custom Events**: Configurable event types (planned)

### 4.5 Notifications

#### **Email Notifications**
- ✅ **Invitation Emails**: Sent when users are invited (console-logged)
- ✅ **Topic Subscriptions**: Users can subscribe to topics
- ✅ **Group Subscriptions**: Users can subscribe to groups
- 🔄 **Email Delivery**: Actual email sending (currently stubbed)
- 🔄 **Notification Preferences**: User-configurable settings (planned)
- 🔄 **Digest Emails**: Daily/weekly summaries (planned)

#### **In-App Notifications**
- 🔄 **Real-time Alerts**: New comments, mentions (planned)
- 🔄 **Notification Center**: Centralized notification view (planned)

---

## 5. User Flows

### 5.1 Invitation & Onboarding Flow

```
1. HubSpot Admin opens contact record
2. Admin selects group from CRM card dropdown
3. Admin clicks "Send Invitation"
4. System generates unique token and invitation link
5. Email sent to contact (currently logged to console)
6. Contact clicks invitation link
7. Contact lands on registration page (pre-filled email)
8. Contact sets name and password
9. System creates user account and group membership
10. Contact is logged in and redirected to community feed
```

### 5.2 Posting Flow

```
1. User logs into community
2. User navigates to group feed or topic feed
3. User types content in "What's on your mind?" box
4. User optionally uploads an image
5. User selects group (if on general feed)
6. User clicks "Post" button
7. Post appears in feed immediately
8. Subscribed users receive email notifications (when implemented)
```

### 5.3 Topic Discussion Flow

```
1. User navigates to group page
2. User clicks "Topics" tab
3. User browses existing topics or creates new topic
4. User clicks on a topic to view topic feed
5. User reads posts and comments
6. User can subscribe to topic for notifications
7. User creates posts within the topic
8. User comments on posts
```

---

## 6. Technical Architecture

### 6.1 API Endpoints

#### **Authentication**
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login with email/password
- `GET /oauth/google` - Initiate Google OAuth
- `GET /oauth/google/callback` - Handle OAuth callback

#### **Groups**
- `GET /api/groups` - List all groups
- `POST /api/groups` - Create new group (admin)
- `GET /api/groups/:id` - Get group details
- `GET /api/groups/:id/members` - List group members

#### **Invitations**
- `POST /api/invitations` - Send invitation
- `GET /api/invitations/verify?token=` - Verify invitation token
- `POST /api/invitations/accept` - Accept invitation

#### **Posts**
- `GET /api/posts/feed` - Get user's feed (all groups)
- `POST /api/posts` - Create new post
- `GET /api/posts/:id` - Get post details
- `POST /api/posts/:id/comments` - Add comment to post
- `GET /api/posts/:id/comments` - Get post comments

#### **Topics**
- `GET /api/topics?groupId=` - List topics in a group
- `POST /api/topics` - Create new topic
- `GET /api/topics/:id` - Get topic details
- `GET /api/topics/:id/posts` - Get posts in topic
- `PUT /api/topics/:id` - Update topic (creator/admin only)
- `DELETE /api/topics/:id` - Delete topic (creator/admin only)
- `POST /api/topics/:id/subscribe` - Subscribe to topic
- `DELETE /api/topics/:id/subscribe` - Unsubscribe from topic

### 6.2 Authentication & Authorization

#### **JWT Authentication**
- Tokens issued on login/registration
- 24-hour expiration
- Stored in localStorage on frontend
- Sent via Authorization header

#### **Role-Based Access Control**
- **Group Admin**: Can manage group settings, approve members
- **Group Member**: Can view content, create posts/comments
- **Topic Creator**: Can edit/delete their own topics
- **HubSpot Admin**: Can manage all topics (via HubSpot integration)

#### **Access Rules**
- Users can only see groups they're members of
- Users can only see topics within their groups
- Users can only create posts in groups they belong to
- Only topic creators and admins can modify topics

### 6.3 Database Schema
See `backend/prisma/schema.prisma` for the complete Prisma schema definition.

**Key Design Decisions:**
- SQLite for simplicity (easily migrated to PostgreSQL for production)
- Soft deletes not implemented (hard deletes for now)
- Timestamps on all entities for audit trails
- Unique constraints on email, hubspotContactId, invitation tokens
- Composite unique constraints on subscriptions (userId + topicId/groupId)

---

## 7. User Interface

### 7.1 Frontend Pages

#### **Public Pages**
- `/login` - Email/password and Google OAuth login
- `/accept-invite` - Invitation acceptance and registration

#### **Authenticated Pages**
- `/` - Community feed (all posts from user's groups)
- `/groups/:id` - Individual group view with tabs
- `/topics` - Topics listing for a group
- `/topics/:id` - Topic feed (posts within a topic)
- `/members` - Member directory for a group
- `/install` - OAuth installation flow

### 7.2 Navigation Structure

```
Left Sidebar Navigation:
├── Feed (Home)
├── Groups
│   ├── Group 1
│   │   ├── Feed
│   │   ├── Topics
│   │   └── Members
│   ├── Group 2
│   └── ...
└── Profile (future)
```

### 7.3 Design Principles
- **Clean & Modern**: Minimalist interface focused on content
- **Mobile-Responsive**: Works on all device sizes
- **Accessible**: Semantic HTML, keyboard navigation
- **Fast**: Optimized loading, minimal dependencies
- 🔄 **Premium Aesthetics**: Enhanced visual design (planned improvement)

---

## 8. Integration Specifications

### 8.1 HubSpot API Integration

#### **Required Scopes**
- `crm.objects.contacts.read` - Read contact information
- `crm.objects.contacts.write` - Update contact records
- `timeline` - Create timeline events

#### **API Calls**
- **Get Contact**: Retrieve contact email when sending invitations
- **Create Timeline Event**: Log community activity (stubbed)

#### **Authentication**
- Private App Access Token stored in `backend/.env`
- Token passed in Authorization header

### 8.2 Google OAuth Integration

#### **OAuth Flow**
1. User clicks "Sign in with Google"
2. Redirect to Google OAuth consent screen
3. User approves permissions
4. Google redirects to `/oauth/google/callback`
5. Backend exchanges code for user info
6. System creates/updates user account
7. JWT token issued and user logged in

#### **Required Scopes**
- `profile` - User's name and profile picture
- `email` - User's email address

---

## 9. Security & Privacy

### 9.1 Security Measures

#### **Authentication Security**
- ✅ Passwords hashed with bcrypt (salt rounds: 10)
- ✅ JWT tokens with expiration
- ✅ Secure token generation for invitations (crypto.randomBytes)
- 🔄 HTTPS enforcement (production)
- 🔄 Rate limiting (planned)
- 🔄 CSRF protection (planned)

#### **Data Access Control**
- ✅ Users can only access groups they're members of
- ✅ API endpoints validate group membership
- ✅ Topic access restricted to group members
- ✅ Role-based permissions for admin actions

#### **API Security**
- ✅ CORS configured for specific origins
- ✅ Input validation on all endpoints
- 🔄 Request sanitization (planned)
- 🔄 SQL injection prevention (Prisma ORM handles this)

### 9.2 Privacy Considerations

#### **Data Collection**
- Minimal data collection (email, name, avatar)
- HubSpot contact ID for integration only
- No tracking or analytics (currently)

#### **Data Retention**
- User data retained while account is active
- 🔄 Account deletion workflow (planned)
- 🔄 GDPR compliance measures (planned)

#### **Third-Party Integrations**
- HubSpot: Contact data synced bidirectionally
- Google: OAuth only, no ongoing data sharing

---

## 10. Performance & Scalability

### 10.1 Current Performance

#### **Database**
- SQLite for development (single-file database)
- Prisma ORM for efficient queries
- Indexes on foreign keys (automatic)

#### **API Response Times**
- Target: < 200ms for most endpoints
- Feed loading: < 500ms for 50 posts

#### **Frontend Performance**
- Vite for fast development builds
- Code splitting by route
- Lazy loading of images

### 10.2 Scalability Considerations

#### **Database Migration Path**
- SQLite → PostgreSQL for production
- Prisma supports seamless migration
- Add connection pooling (PgBouncer)

#### **Caching Strategy** (Future)
- Redis for session storage
- Cache frequently accessed data (group lists, user profiles)
- Invalidate cache on updates

#### **Load Balancing** (Future)
- Horizontal scaling of API servers
- CDN for static assets
- WebSocket server for real-time features

---

## 11. Testing Strategy

### 11.1 Current Testing

#### **Manual Testing**
- Comprehensive testing guide in `TESTING_GUIDE.md`
- End-to-end user flows documented
- HubSpot integration testing procedures

#### **Test Coverage**
- 🔄 Unit tests (planned)
- 🔄 Integration tests (planned)
- 🔄 E2E tests (planned)

### 11.2 Testing Priorities

#### **Critical Paths**
1. Invitation flow (HubSpot → Registration → Login)
2. Post creation and display
3. Group membership and access control
4. Topic creation and management
5. Comment functionality

#### **Edge Cases**
- Expired invitation tokens
- Duplicate email registrations
- Invalid group access attempts
- Missing HubSpot contact IDs

---

## 12. Deployment & Operations

### 12.1 Current Deployment

#### **Local Development**
- Backend: `http://localhost:3000`
- Frontend: `http://localhost:5173`
- HubSpot Extensions: Uploaded via HubSpot CLI

#### **Environment Variables**
```
DATABASE_URL=file:./prisma/dev.db
JWT_SECRET=your-secret-key
HUBSPOT_ACCESS_TOKEN=your-hubspot-token
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
FRONTEND_URL=http://localhost:5173
```

### 12.2 Production Deployment Plan

#### **Backend Hosting**
- **Recommended**: Railway, Render, or Heroku
- PostgreSQL database (managed service)
- Environment variables via platform secrets
- Auto-scaling based on traffic

#### **Frontend Hosting**
- **Recommended**: Vercel, Netlify, or Cloudflare Pages
- Static build deployment
- CDN distribution
- Custom domain

#### **HubSpot Extensions**
- Upload via HubSpot CLI to production account
- Update API URLs to production backend
- Test in staging environment first

#### **Email Service**
- **Recommended**: SendGrid, Mailgun, or AWS SES
- Replace console.log with actual email sending
- Template management for invitation emails

---

## 13. Roadmap & Future Enhancements

### 13.1 Phase 1: Core Stability (Current)
- ✅ Basic group and post functionality
- ✅ HubSpot CRM card integration
- ✅ Topic-based discussions
- ✅ Comment system
- ✅ Subscription framework

### 13.2 Phase 2: Enhanced Engagement (Q1 2026)
- 🔄 Actual email notifications (SendGrid integration)
- 🔄 Rich text editor for posts
- 🔄 File uploads (documents, videos)
- 🔄 @mentions and notifications
- 🔄 Reaction/like system
- 🔄 Search functionality

### 13.3 Phase 3: Advanced Features (Q2 2026)
- 🔄 Real-time chat (WebSockets)
- 🔄 Events and calendar
- 🔄 Polls and surveys
- 🔄 Gamification (badges, points)
- 🔄 Advanced analytics dashboard
- 🔄 Mobile app (React Native)

### 13.4 Phase 4: Enterprise Features (Q3 2026)
- 🔄 SSO integration (SAML, OIDC)
- 🔄 Advanced admin controls
- 🔄 Custom branding per group
- 🔄 API for third-party integrations
- 🔄 Moderation tools and workflows
- 🔄 Compliance features (GDPR, SOC2)

---

## 14. Success Metrics

### 14.1 Key Performance Indicators (KPIs)

#### **Adoption Metrics**
- Number of groups created
- Number of users invited
- Invitation acceptance rate
- Daily/Monthly active users

#### **Engagement Metrics**
- Posts per user per month
- Comments per post
- Topic subscription rate
- Average session duration

#### **Integration Metrics**
- HubSpot timeline events created
- CRM card usage frequency
- Contact-to-user conversion rate

#### **Technical Metrics**
- API response time (p95)
- Error rate
- Uptime percentage
- Page load time

### 14.2 Success Criteria

#### **Launch Success**
- 90%+ invitation acceptance rate
- < 500ms average API response time
- Zero critical bugs in production
- 95%+ uptime

#### **Growth Success**
- 50+ active groups within 6 months
- 1000+ registered users within 6 months
- 70%+ monthly active user rate
- 5+ posts per active user per month

---

## 15. Support & Documentation

### 15.1 Current Documentation
- ✅ `README.md` - Setup and running instructions
- ✅ `TESTING_GUIDE.md` - Comprehensive testing procedures
- ✅ `PRD.md` - This product requirements document
- ✅ Inline code comments
- 🔄 API documentation (planned)
- 🔄 User guide (planned)

### 15.2 Support Channels
- 🔄 In-app help center (planned)
- 🔄 Email support (planned)
- 🔄 Community forum (planned)
- 🔄 Video tutorials (planned)

---

## 16. Risks & Mitigations

### 16.1 Technical Risks

| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| HubSpot API changes | High | Medium | Monitor HubSpot changelog, version API calls |
| Database performance at scale | High | High | Migrate to PostgreSQL, implement caching |
| Security vulnerabilities | Critical | Medium | Regular security audits, dependency updates |
| Email deliverability issues | Medium | Medium | Use reputable ESP, implement SPF/DKIM |

### 16.2 Business Risks

| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| Low user adoption | High | Medium | Focus on onboarding UX, provide training |
| Competition from existing platforms | Medium | High | Emphasize HubSpot integration as differentiator |
| Feature creep | Medium | High | Strict prioritization, phased roadmap |
| Support burden | Medium | Medium | Self-service documentation, automation |

---

## 17. Appendices

### 17.1 Glossary

- **CRM Card**: HubSpot UI extension displayed on contact records
- **Group**: Private community with isolated members and content
- **Topic**: Sub-section within a group for organized discussions
- **Invitation Token**: Unique, time-limited token for secure invitations
- **Timeline Event**: Activity logged to HubSpot contact timeline
- **Subscription**: User preference to receive email notifications

### 17.2 References

- HubSpot API Documentation: https://developers.hubspot.com/docs/api/overview
- HubSpot UI Extensions: https://developers.hubspot.com/docs/platform/ui-extensions-overview
- Prisma Documentation: https://www.prisma.io/docs
- React Documentation: https://react.dev

### 17.3 Change Log

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 1.0 | 2025-11-24 | Initial PRD creation | SmartSpot Team |

---

## 18. Approval & Sign-off

**Document Status**: Draft  
**Approval Required From**:
- [ ] Product Owner
- [ ] Engineering Lead
- [ ] Design Lead
- [ ] HubSpot Integration Specialist

**Next Review Date**: 2025-12-24

---

*This PRD is a living document and will be updated as the product evolves.*

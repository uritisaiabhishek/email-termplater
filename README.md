# Email Template Maker - Complete Documentation

## 📋 Overview

Email Template Maker is a powerful email creation and campaign management tool built with React, TypeScript, and Supabase. This platform helps businesses create beautiful email templates, manage marketing campaigns, and track email delivery with an intuitive interface and powerful features.

### 🎯 Key Features
- **Email Template Editor**: Visual HTML/CSS editor with live preview
- **Template Management**: Save, edit, and organize custom email templates
- **Predefined Templates**: Ready-to-use templates for common use cases
- **Bulk Email Campaigns**: Send personalized emails to multiple recipients
- **Email History**: Track all sent emails and their delivery status
- **Template Variables**: Personalize emails with dynamic placeholders
- **Test Emails**: Send test emails before launching campaigns
- **Export Options**: Download HTML templates or copy to clipboard

---

## 🏗️ Project Architecture

### Technology Stack
- **Frontend**: React 18.3.1 with TypeScript
- **UI Framework**: Tailwind CSS + shadcn/ui components
- **State Management**: Zustand with persistence
- **Backend**: Supabase (PostgreSQL + Edge Functions)
- **Email Service**: Twilio SendGrid integration
- **Build Tool**: Vite
- **Testing**: Vitest + Testing Library

### Project Structure
```
mailTemplater/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── email/          # Email template components
│   │   ├── ui/             # shadcn/ui components
│   │   └── ...             # Other components
│   ├── pages/              # Page components
│   │   ├── Dashboard.tsx   # Dashboard overview
│   │   ├── Marketing.tsx   # Email campaigns
│   │   ├── EmailTemplates.tsx # Template editor
│   │   ├── EmailHistory.tsx   # Email tracking
│   │   └── Settings.tsx   # Application settings
│   ├── store/              # State management
│   │   └── crm.ts          # Data state
│   ├── lib/                # Utility libraries
│   │   ├── supabase.ts     # Supabase client
│   │   ├── email-templates.ts # Template management
│   │   ├── email-logs.ts   # Email tracking
│   │   └── twilio-email.ts # Email service
│   ├── utils/              # Helper functions
│   └── assets/             # Static assets
├── supabase/
│   ├── functions/
│   │   └── send-email/     # Email sending function
│   └── migrations/         # Database migrations
├── public/                 # Public assets
└── email-templates/        # Predefined HTML templates
```

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js 18+ (recommended: v24.15.0)
- npm or yarn package manager
- Supabase account (for backend services)
- Twilio SendGrid account (for email functionality)

### Step 1: Environment Setup

1. **Clone the repository**
```bash
git clone https://github.com/uritisaiabhishek/email-termplater.git
cd mailTemplater
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
```

Edit `.env` file with your credentials:
```env
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key

# Twilio SendGrid Configuration
VITE_TWILIO_SENDGRID_API_KEY=SG.your-sendgrid-api-key
VITE_TWILIO_SENDGRID_FROM_EMAIL=noreply@yourdomain.com
```

### Step 2: Supabase Setup

1. **Create Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Click "New Project"
   - Choose your organization and region
   - Set a database password
   - Click "Create new project"

2. **Get Project Credentials**
   - Navigate to Project Settings → API
   - Copy the Project URL and anon key
   - Update your `.env` file with these values

3. **Set up Database Tables**
   - The app will automatically create necessary tables for email templates and logs
   - Or run the provided SQL migrations in `supabase/migrations/`

4. **Configure Email Service**
   - Go to Supabase Dashboard → Settings → Edge Functions
   - Add these environment variables:
     ```
     TWILIO_SENDGRID_API_KEY=your-sendgrid-api-key
     TWILIO_SENDGRID_FROM_EMAIL=your-verified-email@example.com
     ```

### Step 3: Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:8080`

---


## 🔧 Advanced Configuration

### Email Template System Setup

#### Twilio SendGrid Configuration
1. **Create Twilio SendGrid Account**
   - Sign up at [sendgrid.com](https://sendgrid.com)
   - Verify your email domain
   - Create an API key

2. **Configure in Supabase**
   ```env
   TWILIO_SENDGRID_API_KEY=SG.your-api-key-here
   TWILIO_SENDGRID_FROM_EMAIL=your-verified-email@domain.com
   ```

3. **Deploy Email Function**
   ```bash
   # Install Supabase CLI
   brew install supabase/tap/supabase
   
   # Link to your project
   supabase link --project-ref your-project-ref
   
   # Deploy email function
   supabase functions deploy send-email
   ```

### Customization Options

#### Theme Customization
- Edit `tailwind.config.ts` for theme changes
- Modify CSS variables in `src/index.css`
- Update component colors in `src/components/ui/`

#### Database Schema
- Tables for email templates and logs are created automatically by the app
- For custom modifications, use Supabase Dashboard
- Backup before making schema changes

#### Adding Predefined Templates
- Add new HTML templates to `src/email-templates/` directory
- Templates will be automatically loaded in the Email Templates page
- Follow the existing template structure for consistency

---

## 🛠️ Development Commands

### Essential Commands
```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run tests
npm run test

# Run tests in watch mode
npm run test:watch

# Lint code
npm run lint

# Build for development
npm run build:dev
```

### Supabase Commands
```bash
# Login to Supabase
supabase login

# Link project
supabase link --project-ref your-project-ref

# Deploy functions
supabase functions deploy send-email

# Check function logs
supabase functions logs send-email
```

---

## 📊 Data Management

### Data Storage
- **Primary Database**: Supabase PostgreSQL
- **Local State**: Zustand with localStorage persistence
- **Real-time Sync**: Supabase real-time subscriptions
- **File Storage**: Supabase Storage (for attachments)

### Data Backup
```bash
# Export Supabase data
supabase db dump --data-only > backup.sql

# Restore Supabase data
supabase db reset
```

### Data Migration
- Use Supabase Dashboard for manual migrations
- SQL scripts available in project (if provided)
- Always backup before migrations

---

## 🔒 Security Considerations

### API Security
- Row Level Security (RLS) policies in Supabase
- API key protection
- CORS configuration
- Input validation

### Best Practices
- Never expose secret keys in frontend
- Use environment variables for sensitive data
- Regular security updates
- Monitor email sending logs
- Verify sender domains in SendGrid

---

## 🚨 Troubleshooting Guide

### Common Issues

#### 1. Supabase Connection Issues
**Problem**: "Supabase configuration missing"
**Solution**: 
- Check `.env` file for correct URL and anon key
- Verify Supabase project is active
- Check network connectivity

#### 2. Email Sending Issues
**Problem**: "Failed to send email"
**Solution**:
- Verify Twilio SendGrid API key is valid
- Check sender email is verified in SendGrid
- Ensure Supabase Edge Functions are deployed
- Check function logs for errors
- Verify environment variables in Supabase Edge Functions settings

#### 3. Template Loading Issues
**Problem**: Templates not appearing
**Solution**:
- Check Supabase database tables are created
- Verify email_templates table exists
- Check browser console for errors
- Clear browser cache

#### 4. Build Issues
**Problem**: Build fails with errors
**Solution**:
- Run `npm install` to update dependencies
- Check TypeScript configuration
- Verify all imports are correct
- Clear node_modules and reinstall

### Debug Mode
Enable debug logging by checking browser console for detailed error messages.

---

## 📈 Performance Optimization

### Frontend Optimization
- Code splitting with React.lazy
- Image optimization
- Bundle size analysis
- Caching strategies

### Backend Optimization
- Database indexing
- Query optimization
- Edge function caching
- CDN usage

### Monitoring
- Use browser DevTools for frontend
- Supabase Dashboard for backend
- Error tracking in console

---

## 🔄 Updates and Maintenance

### Regular Maintenance Tasks
1. **Weekly**: Check for dependency updates
2. **Monthly**: Review security patches
3. **Quarterly**: Performance optimization
4. **Annually**: Major feature updates

### Update Process
```bash
# Check for updates
npm outdated

# Update dependencies
npm update

# Test after updates
npm run test
npm run build
```

### Version Control
- Use semantic versioning
- Create tags for releases
- Document breaking changes
- Maintain CHANGELOG.md

---

## � Complete Feature Guide

### Main Features

#### 1. Dashboard
- Overview of email campaign metrics
- Recent email activities
- Quick access to all modules
- Performance analytics for email campaigns

#### 2. Email Templates
- Visual HTML/CSS editor with live preview
- Create custom email templates from scratch
- Use predefined templates for common use cases
- Save, edit, and delete custom templates
- Copy existing templates to create variations
- Download HTML templates for use elsewhere
- Copy template code to clipboard
- Send test emails to verify templates
- Template organization and management

#### 3. Marketing Campaigns
- Bulk email sending to multiple recipients
- Manual recipient entry for one-time campaigns
- Template variable support ({{name}}, {{company}}, etc.)
- Predefined message templates (Welcome, Follow-up, Promotion, Newsletter, Event)
- Database template integration
- Email preview before sending
- WhatsApp message support (demo mode)
- Campaign status tracking

#### 4. Email History
- Track all sent emails
- View delivery status (sent, failed, demo)
- View recipient details and timestamps
- Filter and search email logs
- Error tracking for failed emails

#### 5. Settings
- Application configuration
- Email service settings
- Template management preferences

---

## �� Support and Contact

### Technical Support
- **Email**: contact@uritisaiabhishek.dev
- **Documentation**: This README file
- **Issue Tracking**: GitHub Issues (if available)

### Training Resources
- User manual sections above
- Video tutorials (if available)
- In-app tooltips and help text

### Community
- User forums (if available)
- Knowledge base
- FAQ section

---

## 📋 Deployment Checklist

### Pre-Deployment Checklist
- [ ] All environment variables set (Supabase URL, SendGrid API key)
- [ ] Database backed up
- [ ] Tests passing
- [ ] Build successful
- [ ] Security review completed
- [ ] Email service configured and tested

### Production Deployment
```bash
# Build for production
npm run build

# Deploy to hosting
# (Follow your hosting provider's instructions)

# Verify deployment
# Check all functionality works
# Test email sending
```

### Post-Deployment
- [ ] Monitor error logs
- [ ] Check email delivery rates
- [ ] Performance monitoring
- [ ] Security monitoring

---

## 🎯 Future Enhancements

### Planned Features
- Advanced email analytics dashboard
- A/B testing for email templates
- Email scheduling and automation
- Integration with more email providers
- Enhanced template library
- Email campaign performance reports
- Recipient segmentation
- Unsubscribe management

### Scalability Considerations
- Load balancing setup
- Database optimization for email logs
- CDN implementation for template assets
- Queue system for bulk email sending

---

## 📄 License and Legal

### License
- This project is proprietary software
- All rights reserved by Uriti Sai abhishek
- Redistribution prohibited without permission

### Legal Notices
- GDPR compliance considerations
- Data privacy policies
- Terms of service
- Usage restrictions

---

## 🏁 Conclusion

This comprehensive documentation provides everything needed to understand, set up, maintain, and extend the Email Template Maker system. For any additional questions or support needs, please contact the development team.

**Project Status**: ✅ Production Ready
**Last Updated**: May 2026
**Version**: 1.0.0

---

*Thank you for choosing Email Template Maker for your email campaign needs!*

# Database Setup Guide for Angels Complex Academy Website

## Prerequisites
- A Supabase account (free tier available)
- Basic understanding of SQL

## Step 1: Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Click "New Project"
3. Choose your organization
4. Enter project details:
   - Name: `angels-complex-academy`
   - Database Password: (create a strong password)
   - Region: Choose closest to Ghana (e.g., Europe West)
5. Click "Create new project" and wait for setup to complete

## Step 2: Set up the database and storage

In Supabase, open **SQL Editor** and run the project's SQL files in this order.
Run each file as a complete query and check that Supabase reports success:

1. `database/schema.sql` - admissions table.
2. `database/jobs.sql` - jobs table used by Careers.
3. `database/applications-admissions-rls.sql` - job applications table and
   initial policies; requires the jobs table.
4. `database/contact_messages.sql`.
5. `database/news_updates.sql`.
6. `database/announcements.sql`.
7. `database/staff.sql`.
8. `database/security-hardening.sql` - administrator allowlist, restrictive
   policies, private resume storage, and the public `news-media` bucket.
9. `database/job-applications-rls.sql` - public insert-only policy for job
   applications, restricted to active adverts and uploaded resume paths.

The hardening migration only applies table policies to tables that already
exist, so run the table setup files first. It is designed to be safe to rerun.
The `applications` bucket is private and accepts resumes up to 5 MB. The
`news-media` bucket is public for viewing and accepts JPEG, PNG, and WebP images
and MP4, WebM, and QuickTime (MOV) videos up to 50 MB;
only allowlisted administrators can upload to it.

For an existing project, check **Table Editor** and run setup SQL only for
tables that are missing. For example, if the hardening migration skipped
`announcements`, run `database/announcements.sql` first, then rerun
`database/security-hardening.sql`. If the public Careers form returns an RLS
error, run `database/job-applications-rls.sql` after the `jobs` and
`job_applications` tables exist. Some table setup files create policies or
triggers without dropping existing ones, so do not rerun every setup file on
an existing database blindly.

### Register administrators

Create each administrator account under **Authentication → Users**, then copy
its UUID and insert it from the SQL Editor:

```sql
INSERT INTO public.admin_users (user_id)
VALUES ('paste-user-uuid-here')
ON CONFLICT (user_id) DO NOTHING;
```

Only users in `admin_users` can access the admin portal or administer protected
data. Never expose service-role keys in the frontend.

### Existing uploaded media

The hardening migration makes `applications` private. Existing resume links are
opened with signed URLs by the admin portal, but previously uploaded news
images/videos in the `applications/updates/` folder will no longer be publicly
available. Re-upload those files through Admin → Updates after the migration;
new media is saved in `news-media`.

## Step 3: Configure Environment Variables

1. In your Supabase dashboard, go to "Settings" → "API"
2. Copy your project URL and anon key
3. Update your `.env` file:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

Replace the placeholder values with your actual Supabase credentials.

## Step 4: Test the Connection

1. Start your development server: `npm run dev`
2. Navigate to the Admissions page
3. Try submitting a test application
4. Check your Supabase dashboard → "Table Editor" → "admissions" to see the data

## Step 5: Email the School

After a successful form submission, the website offers a prefilled email draft
addressed to `angelsacademyghana@gmail.com`. This uses the visitor's email app
and does not require a separate website email service or provider account.
The visitor must have an email app configured and press Send. Career
applicants should attach their CV to the draft if they want to email a copy;
the uploaded CV remains available with the online application.

## Database Features

### Automatic Features
- **Timestamps**: `created_at` and `updated_at` are automatically managed
- **UUIDs**: Each admission gets a unique identifier
- **Validation**: Database enforces data types and constraints

### Security Features
- **Row Level Security**: Prevents unauthorized access
- **Input Validation**: Protects against malicious data
- **Structured Data**: Prevents SQL injection attacks

### Admin Features
- Review admissions and job applications, and update statuses
- Manage jobs, news, announcements, and staff
- View and manage contact messages

## Monitoring and Maintenance

### View Applications
```sql
SELECT * FROM admissions ORDER BY created_at DESC;
```

### Count Applications by Status
```sql
SELECT application_status, COUNT(*) 
FROM admissions 
GROUP BY application_status;
```

### Recent Applications (Last 7 days)
```sql
SELECT * FROM admissions 
WHERE created_at >= NOW() - INTERVAL '7 days'
ORDER BY created_at DESC;
```

## Troubleshooting

### Common Issues

1. **Environment Variables Not Loading**
   - Restart your dev server after updating `.env`
   - Ensure `.env` is in the project root
   - Check for typos in variable names

2. **Database Connection Errors**
   - Verify your Supabase URL and key
   - Check if your Supabase project is active
   - Ensure RLS policies allow your operations

3. **Permission Errors**
   - Check Row Level Security policies
   - Verify the SQL schema was executed correctly
   - Ensure the `admissions` table exists

### Getting Help
- Check Supabase documentation: [docs.supabase.com](https://docs.supabase.com)
- Review the browser console for detailed error messages
- Check the Network tab in DevTools for API responses

## Security Best Practices

1. **Never commit `.env` files** - they're already in `.gitignore`
2. **Use Row Level Security** - run `security-hardening.sql` after all table setup files
3. **Validate input** - both client-side and database level
4. **Monitor usage** - check Supabase dashboard regularly
5. **Backup data** - export important data regularly

## Future Enhancements

1. **Automated Email Notifications** - Alert on new applications
2. **Payment Integration** - Handle application fees
3. **SMS Notifications** - Send status updates
4. **Reporting** - Generate admission reports
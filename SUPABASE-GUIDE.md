# 🚀 Supabase Setup Guide — Qaisrani Paint House

## 📋 5 Simple Steps to Make Your App Online

---

### **STEP 1: Create Supabase Account (FREE)**

1. Open: https://supabase.com
2. Click **"Start your project"**
3. Sign up with Google/GitHub or email
4. It's completely FREE!

```
🌐 supabase.com → Start your project
```

---

### **STEP 2: Create New Project**

1. Click **"New project"**
2. Name it: `qaisrani-paint`
3. Set password (remember it!)
4. Select region: **"Singapore"** (fastest for Pakistan)
5. Click **"Create new project"**

⏱️ Wait 1-2 minutes for setup...

---

### **STEP 3: Get API Keys**

After project is ready:

1. Click on **Settings** (left sidebar)
2. Click on **API**
3. Copy these two values:

| Key | Value | Where to Paste |
|-----|-------|---------------|
| `VITE_SUPABASE_URL` | URL like `https://xxxxx.supabase.co` | `.env` file |
| `VITE_SUPABASE_ANON_KEY` | Long key starting with `eyJ...` | `.env` file |

---

### **STEP 4: Run SQL Setup**

1. Go to **SQL Editor** (left sidebar)
2. Click **New Query**
3. **Copy-Paste ALL** content from `supabase-setup.sql` file
4. Click **Run**
5. You should see "Success" ✅

This creates:
- 📦 Stock Items table
- 💰 Transactions table  
- 📄 Invoices table
- 👤 Users table

---

### **STEP 5: Update .env File**

Create a file named `.env` in your project root and add:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY_HERE
```

**That's IT!** 🎉

Your app is now connected to the cloud database.

---

## 🔄 How It Works Now

| Before | After |
|--------|-------|
| ❌ Data only on one device | ✅ Data stored in cloud |
| ❌ Other device can't see data | ✅ Any device can login & see |
| ❌ Data lost if browser cleared | ✅ Data safe forever |
| ❌ No sync | ✅ Real-time sync |

---

## 📱 Using from 2 Devices

1. **Device 1**: Aap (Manager) — Login as `manager`
2. **Device 2**: Manager login — SAME account
3. Both devices see SAME data!
4. If you add stock on Device 1 → Device 2 auto-refreshes & shows it!

---

## 🔑 Default Login Credentials

| Username | Password | Role | Access |
|----------|----------|------|---------|
| `manager` | `manager123` | Manager | Full access (add, edit, delete, settings) |
| `editor` | `editor123` | Editor | View + Stock In/Out only |

> ⚠️ Change passwords after first login via Settings!

---

## 🖨️ How to Deploy/Host (Optional)

### Option A: Vercel (Recommended - FREE)

1. Push code to GitHub
2. Go to https://vercel.com
3. Import repository
4. Add environment variables (Supabase keys)
5. Deploy! Done!

Your app will be live at: `https://your-app.vercel.app`

### Option B: Netlify (Also FREE)

Same process, go to netlify.com

### Option C: APK / Mobile App

Use **Capacitor** or **PWABuilder** to convert web app to Android APK.

---

## ⚡ Troubleshooting

| Problem | Solution |
|---------|-----------|
| "Table not found" error | Run the SQL setup in Supabase dashboard |
| "Invalid API key" error | Check .env file values are correct |
| Data not syncing | Check internet connection |
| App shows blank screen | Press Refresh button in header |

---

## 🆘 Need Help?

If you face any issue, message me with screenshot! 
I'll help you fix it step by step.

---

**Made with ❤️ for Qaisrani Paint House Taunsa**
*Nippon Paint Stock Management System*

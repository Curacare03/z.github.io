# Quick Start Guide - New Features

This guide helps you quickly use the three new features added to Smart PillBox.

## 🔄 Feature 1: Immediate Sync

### What is it?
When you click "Sync Now", your medication schedule and profile changes are immediately saved to the cloud and will be picked up by your physical pill box device.

### How to use:
1. Make any changes to medication schedules
2. Click the **"Sync Now"** button (blue button in top right)
3. You'll see a confirmation: "Synced X medication times with cloud"
4. Your device will receive the updates within seconds

### When to use:
- After making any schedule changes
- When you want to ensure the device has the latest data
- After editing profile or device information
- Before important medication times

---

## ✏️ Feature 2: Edit Profile & Device

### What is it?
You can now edit your profile information and even change which physical device is connected to your account.

### How to use:

#### Edit Profile Details:
1. Click the **"Edit"** button in the slots screen
2. Select the **"Profile Details"** tab
3. Update any information:
   - Box user name (patient name)
   - Your name (caregiver name)
   - Relationship to patient
   - Patient's age
   - Voice language for device
   - Disease/medical notes
4. Click **"Save Profile"**
5. Changes take effect immediately

#### Change Device ID:
1. Click the **"Edit"** button in the slots screen
2. Select the **"Device ID"** tab
3. Enter the new device ID (e.g., PB-9999-TEST)
4. Click **"Update Device"**
5. ⚠️ Warning: This will disconnect the old device and connect to the new one
6. Your medication schedule will be transferred to the new device

### When to use:
- Update patient information
- Correct spelling mistakes
- Change language preferences
- Switch to a replacement device
- Transfer to a new pill box

---

## 📧 Feature 3: Email Alerts

### What is it?
The system can automatically send email notifications when alerts are triggered - either manually from the app or automatically from the physical device.

### How to use:

#### Send Manual Alert (from App):
1. In the slots screen, click **"Alert System"** to expand
2. Type your alert message (e.g., "Please check on Mom - she hasn't taken her medication")
3. Click **"Send Alert"**
4. Email will be sent to your registered email address
5. Alert will appear as "Active" until cleared

#### Clear Active Alert:
1. Expand the **"Alert System"** section
2. You'll see the active alert in yellow/amber box
3. Click **"Clear Alert"** to dismiss it

#### Automatic Alerts (from Physical Device):
The physical pill box can automatically trigger alerts for:
- **Missed medications**: Patient didn't take pills on time
- **Low battery**: Device battery below 20%
- **Connection issues**: Device lost internet connection
- **Empty compartment**: Pills are running out
- **Emergency button**: Patient pressed the help button

### Setup Required:
Email alerts require backend setup. Follow the instructions in `EMAIL_ALERTS_SETUP.md` to configure:
1. Supabase Edge Function
2. Email service (Resend, SendGrid, etc.)
3. Database triggers

### When to use:
- Test the alert system
- Manual notification to family members
- Emergency situations
- Medication compliance reminders
- Device troubleshooting

---

## 💡 Tips & Best Practices

### Syncing:
- ✅ Always sync after making schedule changes
- ✅ Sync is automatic when editing individual slots, but manual sync ensures everything is up to date
- ✅ Syncing doesn't cost anything - sync as often as you need

### Editing:
- ✅ You can edit profile anytime without affecting medication schedules
- ⚠️ Be careful when changing device ID - make sure the new ID is correct
- ✅ Changes are permanent and sync immediately to the database
- ✅ Use the "relation" field to help identify who manages the device

### Alerts:
- ✅ Test the alert system with a sample message first
- ✅ Keep alert messages clear and actionable
- ✅ Clear alerts after they've been addressed
- ⚠️ Too many alerts can be overwhelming - use judiciously
- ✅ The physical device can send automatic alerts - you don't need to manually send them for missed medications if the device is configured

---

## 🔍 Troubleshooting

### Sync not working?
- Check your internet connection
- Verify you're logged in
- Try refreshing the page
- Check the console for error messages

### Edit button not appearing?
- Make sure you're on the slots screen
- Verify you're logged in
- Try refreshing the page

### Alert emails not arriving?
- Check your spam/junk folder
- Verify email alerts are configured (see EMAIL_ALERTS_SETUP.md)
- Check your registered email is correct
- Test with a simple alert message first

### Device ID change failed?
- Verify the new device ID is correct
- Make sure the device ID isn't already in use
- Check you have permission to connect this device
- Contact support if the device is locked to another account

---

## 📱 Mobile Usage

All features work on mobile devices:
- **Sync**: Large blue button easy to tap
- **Edit**: Dialog adapts to mobile screen size
- **Alerts**: Collapsible section saves space on small screens

---

## 🔒 Security Notes

- Only you can edit your own profile (protected by database security)
- Only you can see your own device and schedules
- Device changes require authentication
- Email alerts only go to your registered email
- All data is encrypted in transit and at rest

---

## 📞 Need Help?

1. Check the error message in the app
2. Review the documentation files:
   - `DATABASE_SETUP.md` - Database configuration
   - `EMAIL_ALERTS_SETUP.md` - Email system setup
   - `IMPLEMENTATION_SUMMARY.md` - Technical details
3. Check browser console for detailed errors
4. Verify database is properly configured

---

## 🎯 Quick Reference

| Feature | Button/Location | What it does |
|---------|----------------|--------------|
| Sync Now | Blue button, top right | Immediately saves all changes to cloud |
| Edit | Outline button, top right | Opens dialog to edit profile or device |
| Alert System | Collapsible section below header | Send/manage email alerts |
| Clear All | Red outline button | Clears all medication schedules |
| Export | Outline button | Downloads schedule as JSON file |
| Sign Out | Outline button | Logs out of the app |

---

## ✨ What's New Summary

1. **Sync Now** button performs immediate cloud sync
2. **Edit** button allows profile and device ID editing
3. **Alert System** enables email notifications for important events

All features are designed to make managing medications easier, safer, and more reliable!

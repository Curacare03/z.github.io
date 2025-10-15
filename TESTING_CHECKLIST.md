# Testing Checklist - Smart PillBox New Features

Use this checklist to verify all new features are working correctly.

---

## 🔧 Pre-Testing Setup

### Database Setup
- [ ] Logged into Supabase Dashboard
- [ ] Opened SQL Editor
- [ ] Ran migration script from `migration_add_alerts.sql`
- [ ] Verified alert column added: `SELECT * FROM profiles LIMIT 1;`
- [ ] Verified alert_notifications table created
- [ ] Checked RLS policies are enabled

### Application Access
- [ ] Logged into Smart PillBox application
- [ ] Navigated to Slots screen
- [ ] Verified "Sync Now" button is visible (blue button)
- [ ] Verified "Edit" button is visible
- [ ] Verified "Alert System" section is visible

---

## ✅ Feature 1: Immediate Sync to Supabase

### Test 1.1: Basic Sync Operation
- [ ] Click "Sync Now" button
- [ ] Toast notification appears
- [ ] Notification shows number of medication times
- [ ] Notification is green (success)
- [ ] No errors in browser console

### Test 1.2: Verify Database Update
- [ ] Open Supabase Dashboard
- [ ] Go to Table Editor → devices
- [ ] Find your device row
- [ ] Check `last_synced_at` column
- [ ] Timestamp should be recent (within last minute)
- [ ] Check `updated_at` column is also updated

### Test 1.3: Sync After Changes
- [ ] Make a change to any medication slot
- [ ] Save the slot
- [ ] Click "Sync Now"
- [ ] Verify toast shows updated count
- [ ] Verify database timestamp updated

### Test 1.4: Network Error Handling
- [ ] Turn off WiFi/network
- [ ] Click "Sync Now"
- [ ] Should see error toast
- [ ] Turn network back on
- [ ] Click "Sync Now" again
- [ ] Should succeed with green toast

**✅ Feature 1 Status**: [ ] Pass / [ ] Fail

---

## ✅ Feature 2: Edit Profile & Device

### Test 2.1: Open Edit Dialog
- [ ] Click "Edit" button in slots screen
- [ ] Dialog opens with two tabs
- [ ] "Profile Details" tab is visible
- [ ] "Device ID" tab is visible
- [ ] Can switch between tabs
- [ ] "Cancel" and "Save" buttons visible

### Test 2.2: Edit Profile Details
- [ ] Click "Edit" button
- [ ] Go to "Profile Details" tab
- [ ] Change "Box user name" to something else
- [ ] Change "Your name" to something else
- [ ] Change "Relation" field
- [ ] Change "Age" field
- [ ] Change "Voice language" dropdown
- [ ] Change "Disease/notes" field
- [ ] Click "Save Profile"
- [ ] Toast notification appears (green)
- [ ] Dialog closes
- [ ] Changes visible in header immediately

### Test 2.3: Verify Profile Changes in Database
- [ ] Open Supabase Dashboard
- [ ] Go to Table Editor → profiles
- [ ] Find your profile row
- [ ] Verify all changes are saved
- [ ] Check `updated_at` timestamp is recent

### Test 2.4: Edit Profile Validation
- [ ] Click "Edit" button
- [ ] Clear "Box user name" (make it empty)
- [ ] Click "Save Profile"
- [ ] Should see error message
- [ ] Required fields should be validated
- [ ] Dialog should not close on error

### Test 2.5: View Current Device
- [ ] Click "Edit" button
- [ ] Go to "Device ID" tab
- [ ] Current device ID is shown (disabled/grayed out)
- [ ] New device ID field is empty
- [ ] Warning message is displayed

### Test 2.6: Change Device ID
- [ ] Click "Edit" button
- [ ] Go to "Device ID" tab
- [ ] Note current device ID
- [ ] Enter new device ID (e.g., PB-TEST-9999)
- [ ] Read warning message
- [ ] Click "Update Device"
- [ ] Toast notification appears
- [ ] Dialog closes
- [ ] New device ID shown in header

### Test 2.7: Verify Device Change in Database
- [ ] Open Supabase Dashboard
- [ ] Go to Table Editor → devices
- [ ] Find old device ID row
- [ ] Verify it's disconnected OR deleted
- [ ] Find new device ID row
- [ ] Verify `connected` is true
- [ ] Verify `schedule` is preserved
- [ ] Verify `owner_user_id` is your user ID

### Test 2.8: Cancel Edit Operation
- [ ] Click "Edit" button
- [ ] Make some changes
- [ ] Click "Cancel"
- [ ] Dialog closes
- [ ] Changes are NOT saved
- [ ] Original values still shown

**✅ Feature 2 Status**: [ ] Pass / [ ] Fail

---

## ✅ Feature 3: Email Alerts

### Test 3.1: Open Alert System
- [ ] Locate "Alert System" button/section
- [ ] Click to expand
- [ ] AlertManager component appears
- [ ] Text area for alert message visible
- [ ] "Send Alert" button visible
- [ ] Informational boxes displayed

### Test 3.2: Send Manual Alert (Basic)
- [ ] Expand Alert System
- [ ] Type test message: "TEST: This is a test alert"
- [ ] Click "Send Alert"
- [ ] Toast notification appears (green)
- [ ] Alert text area cleared

### Test 3.3: Verify Alert in Database
- [ ] Open Supabase Dashboard
- [ ] Go to Table Editor → profiles
- [ ] Find your profile row
- [ ] Check `alert` column
- [ ] Should contain your test message
- [ ] Check `updated_at` is recent

### Test 3.4: View Active Alert
- [ ] Refresh the app
- [ ] Expand Alert System
- [ ] Yellow/amber box should appear
- [ ] Shows "Active Alert"
- [ ] Displays your alert message
- [ ] "Clear Alert" button visible

### Test 3.5: Clear Active Alert
- [ ] With active alert showing
- [ ] Click "Clear Alert" button
- [ ] Toast notification appears
- [ ] Yellow box disappears
- [ ] Alert System returns to normal state

### Test 3.6: Verify Alert Cleared in Database
- [ ] Open Supabase Dashboard
- [ ] Go to Table Editor → profiles
- [ ] Find your profile row
- [ ] Check `alert` column
- [ ] Should be NULL or empty

### Test 3.7: Alert Validation
- [ ] Expand Alert System
- [ ] Leave message blank
- [ ] Click "Send Alert"
- [ ] Should see error toast
- [ ] Alert should not be saved

### Test 3.8: Alert History (if configured)
- [ ] Open Supabase Dashboard
- [ ] Go to Table Editor → alert_notifications
- [ ] Should see log of sent alerts
- [ ] Check user_id matches yours
- [ ] Check alert_message is logged
- [ ] Check created_at timestamp

---

## 📧 Email Alerts Setup (Optional)

### Test 3.9: Email Configuration Check
- [ ] Reviewed EMAIL_ALERTS_SETUP.md
- [ ] Decided on implementation option
- [ ] Installed pg_net extension (if using Edge Function)
- [ ] Created Edge Function (if using that option)
- [ ] Configured email service API key
- [ ] Deployed Edge Function
- [ ] Created database trigger

### Test 3.10: Send Email Alert (if configured)
- [ ] Send alert via Alert System
- [ ] Wait 5-10 seconds
- [ ] Check email inbox
- [ ] Email should arrive
- [ ] Email should contain alert message
- [ ] Email should have proper formatting
- [ ] Check spam folder if not in inbox

### Test 3.11: Verify Email Auto-Clear (if configured)
- [ ] Send alert
- [ ] Wait for email to arrive
- [ ] Refresh Supabase profiles table
- [ ] Alert column should be NULL
- [ ] Alert was automatically cleared after sending

### Test 3.12: Alert from Direct Database Update
- [ ] Open Supabase Dashboard
- [ ] Go to Table Editor → profiles
- [ ] Find your profile
- [ ] Manually update `alert` column
- [ ] Set value: "Direct database test alert"
- [ ] Save the change
- [ ] (If email configured) Check email inbox
- [ ] Email should arrive within 5-10 seconds

**✅ Feature 3 Status**: [ ] Pass / [ ] Fail

---

## 🔄 Integration Tests

### Test 4.1: Sync + Edit Flow
- [ ] Edit profile details
- [ ] Save changes
- [ ] Make schedule change
- [ ] Click "Sync Now"
- [ ] Both profile and device should update
- [ ] Check database for both updates

### Test 4.2: Alert + Sync Flow
- [ ] Send alert
- [ ] Make schedule change
- [ ] Click "Sync Now"
- [ ] Both operations should succeed
- [ ] No conflicts or errors

### Test 4.3: Edit Device + Sync Flow
- [ ] Change device ID
- [ ] Schedule should transfer
- [ ] Click "Sync Now"
- [ ] New device should sync
- [ ] Check new device in database

### Test 4.4: Multiple Features in Sequence
- [ ] Edit profile
- [ ] Send alert
- [ ] Change schedule
- [ ] Sync now
- [ ] Edit device
- [ ] Clear alert
- [ ] All operations succeed
- [ ] No data corruption
- [ ] No errors

**✅ Integration Tests Status**: [ ] Pass / [ ] Fail

---

## 📱 Mobile Testing

### Test 5.1: Responsive Design
- [ ] Open app on mobile device
- [ ] "Sync Now" button visible and tappable
- [ ] "Edit" button visible and tappable
- [ ] Edit dialog fits on screen
- [ ] Tabs are tappable
- [ ] Alert System collapses/expands properly
- [ ] All buttons are large enough to tap

### Test 5.2: Mobile Functionality
- [ ] Sync Now works on mobile
- [ ] Edit profile works on mobile
- [ ] Edit device works on mobile
- [ ] Send alert works on mobile
- [ ] All toasts appear correctly
- [ ] No UI overflow issues

**✅ Mobile Tests Status**: [ ] Pass / [ ] Fail

---

## 🔒 Security Testing

### Test 6.1: Authentication Required
- [ ] Try accessing without login
- [ ] Should redirect to auth screen
- [ ] Cannot access edit features
- [ ] Cannot send alerts

### Test 6.2: User Isolation
- [ ] Create second test account
- [ ] Login as user 1
- [ ] Note your device ID and profile
- [ ] Logout
- [ ] Login as user 2
- [ ] Cannot see user 1's data
- [ ] Cannot edit user 1's profile
- [ ] Cannot access user 1's device

### Test 6.3: Data Validation
- [ ] Try editing with invalid data
- [ ] Try SQL injection in text fields
- [ ] Try XSS in alert messages
- [ ] Application should sanitize/validate
- [ ] No security errors

**✅ Security Tests Status**: [ ] Pass / [ ] Fail

---

## 🐛 Error Handling Testing

### Test 7.1: Network Errors
- [ ] Disable internet
- [ ] Try sync
- [ ] Should show error toast
- [ ] Try edit profile
- [ ] Should show error toast
- [ ] Try send alert
- [ ] Should show error toast
- [ ] Re-enable internet
- [ ] Features work again

### Test 7.2: Invalid Input
- [ ] Try empty required fields
- [ ] Try invalid age (negative, > 150)
- [ ] Try invalid device ID format
- [ ] Try duplicate device ID
- [ ] Should show appropriate errors
- [ ] UI should remain stable

### Test 7.3: Database Errors
- [ ] Temporarily disable RLS policies
- [ ] Try to edit profile
- [ ] Should show permission error
- [ ] Re-enable RLS policies
- [ ] Features work again

**✅ Error Handling Status**: [ ] Pass / [ ] Fail

---

## 📊 Performance Testing

### Test 8.1: Load Time
- [ ] Refresh app
- [ ] Note load time
- [ ] Should load in < 3 seconds
- [ ] No console errors
- [ ] All features render

### Test 8.2: Operation Speed
- [ ] Click "Sync Now"
- [ ] Should complete in < 1 second
- [ ] Click "Edit" 
- [ ] Dialog should open instantly
- [ ] Save profile
- [ ] Should save in < 1 second
- [ ] Send alert
- [ ] Should send in < 1 second

### Test 8.3: Large Schedules
- [ ] Fill all 6 slots with multiple times
- [ ] Click "Sync Now"
- [ ] Should still complete quickly
- [ ] No lag or freeze
- [ ] Toast shows correct count

**✅ Performance Status**: [ ] Pass / [ ] Fail

---

## 📝 Documentation Testing

### Test 9.1: Documentation Completeness
- [ ] README_NEW_FEATURES.md exists and is readable
- [ ] QUICK_START_GUIDE.md exists and is readable
- [ ] FEATURES_OVERVIEW.md exists and is readable
- [ ] IMPLEMENTATION_SUMMARY.md exists and is readable
- [ ] CHANGES_SUMMARY.md exists and is readable
- [ ] EMAIL_ALERTS_SETUP.md exists and is readable
- [ ] migration_add_alerts.sql exists and is runnable

### Test 9.2: Documentation Accuracy
- [ ] Follow QUICK_START_GUIDE.md step by step
- [ ] All steps work as described
- [ ] Screenshots/diagrams match actual UI
- [ ] No broken links or references
- [ ] Code examples work if copy-pasted

**✅ Documentation Status**: [ ] Pass / [ ] Fail

---

## ✅ Final Checklist

### Critical Items
- [ ] All database migrations run successfully
- [ ] Sync Now button works and updates database
- [ ] Edit Profile works and saves to database
- [ ] Edit Device works and transfers schedule
- [ ] Alert System displays and saves alerts
- [ ] No console errors during normal use
- [ ] No data loss or corruption
- [ ] All toast notifications appear correctly

### Optional Items
- [ ] Email alerts configured and tested
- [ ] Email delivery confirmed
- [ ] Alert auto-clear working
- [ ] Alert history logging enabled

### Documentation
- [ ] User documentation reviewed
- [ ] Technical documentation reviewed
- [ ] Migration script documented
- [ ] Troubleshooting guide available

### Production Readiness
- [ ] All tests passed
- [ ] No critical bugs found
- [ ] Performance is acceptable
- [ ] Security is validated
- [ ] Users can be trained

---

## 📊 Test Results Summary

| Feature | Status | Notes |
|---------|--------|-------|
| Sync Now | ⬜ Pass / ⬜ Fail | |
| Edit Profile | ⬜ Pass / ⬜ Fail | |
| Edit Device | ⬜ Pass / ⬜ Fail | |
| Alert System | ⬜ Pass / ⬜ Fail | |
| Email Alerts | ⬜ Pass / ⬜ Fail / ⬜ N/A | |
| Integration | ⬜ Pass / ⬜ Fail | |
| Mobile | ⬜ Pass / ⬜ Fail | |
| Security | ⬜ Pass / ⬜ Fail | |
| Error Handling | ⬜ Pass / ⬜ Fail | |
| Performance | ⬜ Pass / ⬜ Fail | |

---

## 🎯 Overall Status

**Date Tested**: _______________

**Tester Name**: _______________

**Overall Result**: ⬜ All Tests Passed / ⬜ Some Tests Failed

**Ready for Production**: ⬜ Yes / ⬜ No (needs fixes)

---

## 📝 Issues Found

List any issues discovered during testing:

1. ______________________________________________________
2. ______________________________________________________
3. ______________________________________________________

---

## ✅ Sign-off

- [ ] All critical tests passed
- [ ] Documentation reviewed and approved
- [ ] Production deployment authorized
- [ ] User training scheduled

**Signed**: _______________  
**Date**: _______________

---

**End of Testing Checklist**

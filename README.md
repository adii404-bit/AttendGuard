# AttendGuard — Smart Attendance & Pre-Exam Planner

**Stack:** React 18 · Vite · Tailwind CSS v4 · Lucide Icons · LocalStorage (Local-First)

## Overview
College students often fall below the mandatory minimum attendance threshold (typically 75%) before realizing it, while scattered exam dates lead to last-minute study panic. **AttendGuard** combines real-time subject-wise attendance tracking, exact safe-skip and recovery forecasting, and an automated **7-day pre-exam study countdown** linked directly to attendance eligibility.

## Key Features
- **One-Tap Attendance Logging:** Mark daily classes (`Present` / `Absent` / `Cancelled`) mapped directly to your weekly timetable, with instant percentage delta previews, tap-to-undo, bulk "Mark All Present", date navigation, and extra/makeup class logging.
- **Safe-Skip & Recovery Calculator:** Exact integer-safe calculations showing how many classes you can safely skip—or how many consecutive classes you must attend—to meet your threshold (customizable from 50%–95%), plus an interactive What-If simulator, auto-recovery preset, and timetable-based exam-day reachability projection.
- **7-Day Exam & Study Countdown:** Automated alerts starting 7 days before every exam, combining live syllabus topic check-ins, auto-generated day-by-day study sprints, optional browser notifications, and attendance eligibility warnings.
- **Eye-Soothing Dual Theme:** Warm Paper Light Mode and Calm Twilight Dark Mode (plus System sync), persisted with zero flash on reload.
- **Local-First & Portable:** Works 100% offline in the browser with realistic sample semester data out of the box, plus one-click **Reset Demo Data**, **Clear & Start Blank**, and **Export/Import JSON** backup in Settings.

## Running Locally
```bash
npm install
npm run dev
```

## Running Tests & Production Build
```bash
npm test
npm run build
```

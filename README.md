# NRR Construction - Salary Management System

This is a comprehensive Labour Salary Calculation System designed for NRR Construction. It simplifies daily wage tracking, overtime calculations, and monthly salary roll-overs.

## Key Features

### 1. Daily Entry System
- **Quick Data Entry**: Record daily work details including Name, Role, Site, Wage, OT, and Advances.
- **Smart Suggestions**: Auto-suggests Labour Names as you type based on previous entries.
- **Auto-Date**: Defaults to today's date for faster entry.

### 2. Automated Calculations (Rollover)
- **Real-Time Summary**: The main dashboard automatically aggregates all daily entries into a single summary row per worker.
- **Net Due Calculation**: 
  - `Total Earnings = (Daily Wages + OT Amount)`
  - `Net Due = Total Earnings - Total Advances`
- **Month Filtering**: View summaries for "All Time" or filter by specific months to see monthly payouts.

### 3. History & Management
- **Detailed History**: Click the "Eye" icon next to any worker to see their full work history (dates, sites, specific payments).
- **Edit/Delete**: Correct mistakes directly from the History view.
- **Role Tracking**: Automatically detects role (Mason/Labour).

### 4. Reporting
- **Export to CSV**: Download detailed reports for Excel or Google Sheets.
- **Search**: Instantly filter workers by Name or Site.

## How to Use

1. **Open the App**: Double-click `index.html`.
2. **Add Entry**: 
   - Select Date (default is Today).
   - Type Labour Name (select from list if existing).
   - Enter Role, Site, Wage, OT Hours/Rate, and Advance.
   - Click "Save Entry".
3. **View Summary**: 
   - The table below shows the **Total Due** for each worker.
   - Use the **Month Dropdown** to see totals for a specific month.
4. **Manage Records**:
   - Click the **Eye Icon** (👁️) to view detailed history.
   - In the history popup, use the **Pencil** to edit or **Trash Can** to delete specific daily entries.
5. **Export**: Click "Export Report" to save data.

## Technical Details

- **Technology**: HTML5, CSS3, JavaScript (Vanilla).
- **Data Storage**: LocalStorage (Browser). Data persists even after closing the browser.
- **Responsive**: Works on Desktop and Mobile.

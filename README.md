# Kendoplan App

Static training schedule site for GitHub and Vercel.

## Files

- `index.html`: published page
- `training_schedule.json`: source of the schedule data
- `anivesarydata.csv`: birthday data copied from `anniversary-app` (month/day format)
- `anniversary-image.png`, `anniversary.css`, `anniversary.js`: birthday card and display logic

## Update flow

1. Edit `training_schedule.json`
2. Commit and push to GitHub
3. Vercel redeploys automatically

The birthday section shows people whose birthdays are in the visitor's current month. After changing `anniversary-app/anivesarydata.csv`, copy the updated CSV to this repository and deploy it. The source card design and image are reused here. Page controls appear when the monthly list exceeds the available space.

## Deploy

Import this repository into Vercel and deploy it as a static site without a build command.

SkillSwap — local full-stack edition

1. Extract the complete ZIP into a permanent, writable folder.
2. Use Node.js 24 or newer. In Terminal, type cd and a space, drag this
   SkillSwap folder into Terminal, then press Enter.
3. Run npm start and visit http://127.0.0.1:3000
   No npm install, network connection, API keys or database setup are needed.
   If port 3000 is busy, on macOS use PORT=3100 npm start and open port 3100.
4. Press Control+C to stop. Run npm start in the same folder next time.

Data
Bookings, wallet history, offers, ratings and uploaded notes are stored in
data/skillswap.sqlite. Stop the server and back up the data folder before
moving or replacing the app. Restore that folder to keep your data.
The database starts fresh. Previously hosted demo data is not imported.
Guest browsers on this computer share the same demo.
The selected demo member and theme are saved in each browser.
Reset demo clears all members' changes and files. This is a local demo with
switchable identities, not an authenticated multi-user service. Use sample files.
Do not share your populated database with others.

Source
The ready-to-run frontend is in public/. Editable React files and business
logic are in src/. Server and SQLite logic are in server.mjs. Only for
editing and rebuilding the frontend, run npm install then npm run build.
Run npm test for booking and credit tests. The local AI classifier is
included. Optional retraining with train.py requires scikit-learn.

On opening, drag upward, swipe up, scroll or click Swipe up karo.
To keep your previous local data, stop the old server first and copy its
data folder into this extracted folder before starting the new version.

Optional profiles
Choose Sign in / Register in the marketplace. A local username and password
work on this copy of the server only. There is no email or password recovery.
This local edition keeps each profile's data separate from the shared guest
demo. Sign out before handing the browser to someone else. The hosted
edition uses ChatGPT sign-in and does not sync with the local database.

Vercel note
The Vercel runtime uses /tmp for the SQLite file because the deployed
application directory is read-only. This prevents the ENOENT startup crash,
but /tmp is temporary and may be cleared between deployments or instances.
SQLite in /tmp is therefore only a runtime-error workaround; it does not
provide durable shared data on Vercel. For persistent production data, move
state, accounts, and note files to a managed database and object storage.

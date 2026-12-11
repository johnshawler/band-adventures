# Course backend

The backend's own guide is the single source of truth for every Adventures game (Band, Orchestra and Music Theory):

**https://trainer-test.thetamusic.com/ssi/tachikawa/ostest/backend/overview.html**

It says what the backend decides (a course's levels, the question types in each level, the questions themselves and their rhythm notation) and how a game asks for questions and saves answers. This repository keeps no copy of it, so nothing here can go out of date: read the page itself before changing `src/backend.js` or the backend part of `src/realm-play.js`.

The sandbox itself, with its test students, is at https://trainer-test.thetamusic.com/ssi/tachikawa/ostest/backend/

The game talks to the backend at `BACKEND_URL`, a constant at the top of `src/backend.js`, set from what the guide says. To point a frontend at another backend (one running locally, or the live one), change that line and rebuild. The game never fetches the guide itself.

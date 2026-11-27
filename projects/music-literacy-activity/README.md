# Music and literacy: a teacher-paced lesson

Creator and classroom workflow designer: **Zachary Halaby**. Developed and iterated with AI coding assistance.

This is the recovered **Jingle Bell Rock** classroom application, preserved with small presentation changes. All 24 named JavaScript functions retain their original text. Its procedural canvas artwork, ten activity routes, teacher plan, pauseable timer, turn rotation, phrase-practice controls and response feedback are part of the actual recovered implementation.

Open `index.html` in a current desktop browser. It is one self-contained HTML file with no dependencies, service connection or installation. No recording, lyrics, learner roster or stored scores are included. Activities work without audio; optional recording playback uses a file chosen locally by the reviewer. No recording is uploaded.

## Classroom problem and design

A whole-class lesson needs a visible teaching point and a predictable way to give another learner a turn without letting a timer take over the lesson. This implementation keeps the teaching point visible, separates response feedback from advancement, and lets the teacher pause, repeat, change activities or restart.

The ten routes cover listening, steady beat, syllables, rhyme, patterns, addition, learning-sequence order, action arrangement, conducting and reflection. The original suggested timings total 40 minutes. Those timings are a plan, not evidence of completed sessions or participation time.

Adaptations are concrete: native buttons support keyboard or partner activation; the teacher notes allow seated gestures and different ways to respond; a reduced-motion control stops continuous decorative movement. A practice pulse is adjustable. The source explicitly distinguishes that classroom pulse from automatic analysis of a recording.

## What changed

- Added a skip link and project-notes footer with creator credit.
- Set practice percussion off initially; the existing checkbox enables it.
- Preserved the original JavaScript, original procedural graphics and activity content.

This is not a new replacement app. The song title and performer are contextual references. The song recording and lyrics remain outside the package, and ownership of the classroom software does not imply ownership of them.

## Try and inspect

Try a wrong syllable response, then the correct one. Use **Next student** to change the item. In the sequence activity, try **Echo** before **Listen**; the application asks for the earlier step. Start the timer and confirm that it does not advance the activity. Try the same controls with Tab and Enter.

The application uses memory-only activity state. The local audio picker creates a temporary browser object URL and releases it on replacement or page exit. A recording selected by a reviewer is outside the delivered source and should be chosen appropriately. No microphone, camera or persistent record path is present.

## Evidence and limits

The selected source was attached to Sent Items on September 29, 2026. Its hash, preserved-function list and exact preparation changes are in [PROVENANCE.json](PROVENANCE.json). This is the latest matching source found in that bounded search, not proof that no newer copy exists elsewhere.

Eight automated browser scenarios covered all ten routes, retries, next-turn variation, enforced sequence, timer behavior, keyboard activation, narrow layout and absence of external requests or runtime errors. See [VALIDATION.md](VALIDATION.md). Real recording codecs, audio phrase playback, touch-board use and assistive hardware were not tested. No learning gains, adoption figures or accessibility certification are claimed.

Use this as one distinct lesson application within a consolidated classroom-tools repository. A project software license remains to be selected; see [LICENSE_STATUS.md](LICENSE_STATUS.md).

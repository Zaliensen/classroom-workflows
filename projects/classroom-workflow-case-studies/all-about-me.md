# Personalized reading: keep support visible

Creator and classroom workflow designer: **Zachary Halaby**. Developed and iterated with AI coding assistance.

## Problem and implemented approach

A correct answer after a prompt is useful instructional feedback, but it does not establish that the initial answer was independent. The recovered All About Me application implements separate first-answer, eventual-answer, and support records around a teacher-controlled response sequence.

The response handler stores the first outcome and response time once. Later retries update the eventual outcome without overwriting that first response. A confirmation step asks the adult to record support before a supported retry or advancement. The code explicitly labels a retry as supported.

## Source evidence

Reviewed version: `Face_All_About_Me_Start_Fixed(1).html`, recovered from the owner's ChatGPT Library. Original source and its hash are retained in a private recovery record.

| Code path | Observable design decision | Practical reason |
| --- | --- | --- |
| `showRespond` | Separate initial and eventual outcomes; reject input while the activity is unarmed or paused | Prevent a later response from silently replacing the first observation |
| `epConfirmResponse` | Pause for adult support confirmation before retrying or finalizing | Include the adult's knowledge of support outside the screen |
| `computeIndependence` | Return unknown when required evidence is missing; examine answer-supplying help before the initial response | Avoid treating missing support information as evidence of independence |
| `conditionsKey` | Include response conditions and transfer variations such as letter case, font, and printed cards | Avoid comparing observations as though changed conditions were identical |

These are source-level observations. The function's internal label `verified_independent` is a rule result, not independently validated evidence of a learner's ability. Timing and adult input still require trustworthy capture and interpretation.

## Adaptation and tradeoff

The workflow separates responding, adult review, and continuing. That can make the observation easier to interpret, but it adds an adult interaction and can interrupt pacing. A useful evaluation would examine whether teachers can complete support recording accurately during a real lesson and whether pauses prevent accidental responses. No such evaluation is claimed here.

## Publication treatment

The original includes rosters, personalized audio, media, progress storage, and profile/reporting functionality. Those original bytes are excluded from this documentation package. The public explanation focuses on the workflow, not a transformation of real student records.

## Application discussion

Explain the user workflow, why the original data model separated initial and eventual outcomes, and how support confirmation affects interpretation. This offers a concrete example of translating an operational need into interface and data rules. It does not establish experience with Palantir products or government deployments.

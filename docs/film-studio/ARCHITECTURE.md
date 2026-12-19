# AI Film Production Studio — Architecture Proposal

## Goal
Add a production-planning workspace to Agnes Video Generator without breaking its existing six task flows. The first target project is an Arabic, approximately 15-minute psychological short inspired by Franz Kafka's *The Metamorphosis*. The workspace must manage story assets and continuity before submitting shots to the existing video pipeline.

## Repository facts verified
- Frontend: Vue 3 + Vite + TypeScript under `frontend/`.
- Build output: `static/`; generated assets are committed and must be rebuilt after frontend changes.
- Existing UI already has task forms, task state, API wrappers, progress polling, artifact management, voice selection, and a creative long-video form.
- Existing backend includes Agnes chat/image/video API adapters and task/pipeline modules.
- Therefore, implement this as an additive project workspace and adapter around existing task APIs. Do not replace the current generation pipeline or duplicate provider/key management.

## Product modules
1. **Project dashboard** — projects, runtime target, aspect ratio, language, status and progress.
2. **Story Bible** — logline, theme, synopsis, acts, tone, visual language and content constraints.
3. **Character Bible** — stable IDs, canonical descriptions, age range, face/body, wardrobe, props, voice profile, reference images and per-story state changes.
4. **World Bible** — location profiles, time/weather, set dressing, lighting rules, palette and recurring props.
5. **Screenplay & scene manager** — ordered scenes and shots with purpose, action, dialogue, duration, location, characters, camera, sound, image prompt and video prompt.
6. **Continuity checker** — deterministic checks for missing references, conflicting wardrobe/location/time/prop states, character presence, scene ordering and shot-duration totals. AI suggestions must be labelled suggestions and never silently overwrite canonical data.
7. **Generation queue** — map approved shots to existing Agnes tasks; preserve shot IDs, reference images, first/last frames and retry/resume metadata.
8. **Review & assembly** — per-shot approval, alternate takes, notes, export manifest and final assembly handoff.

## Data model (v1)
- Project: id, title, language, targetDurationSec, aspectRatio, genre, status, createdAt, updatedAt.
- Character: id, projectId, name, canonicalDescription, wardrobeRules, voiceNotes, referenceAssets[], states[].
- Location: id, projectId, name, canonicalDescription, lightingRules, palette, recurringProps[].
- Scene: id, projectId, order, title, locationId, time, summary, emotionalBeat, durationSec, characterIds[], continuityNotes, status.
- Shot: id, sceneId, order, durationSec, shotType, camera, action, dialogue, sound, imagePrompt, videoPrompt, referenceAssetIds[], startFrameAssetId, endFrameAssetId, generationTaskId, status, reviewNotes.
- Asset: id, projectId, kind, uri, mimeType, source, linkedEntityIds[], createdAt.
- ContinuityIssue: id, projectId, entityType, entityId, severity, message, relatedShotIds[], resolvedAt.

Persist structured project data locally first using the app's existing persistence conventions; do not put API keys into project JSON or export manifests. Confirm backend persistence requirements before adding new endpoints.

## UX and implementation rules
- Arabic-first UI with RTL support; retain English compatibility through the existing i18n system.
- Mobile/tablet responsive; usable at 800px viewport width.
- Keep current Agnes generator available unchanged.
- Add a separate "Film Studio" entry point.
- Autosave with visible saved/unsaved state and recoverable local drafts.
- Explicit approval before generation; no automatic paid provider selection.
- Default to free Agnes provider configuration; clearly label any provider that may incur charges.
- Never promise unlimited free model usage. Provider quotas and availability are external.
- Do not store secrets in local project data, source control, logs or generated prompts.

## Phased delivery
### Phase 1 — foundations
Project schema, local persistence, project dashboard, Story Bible, Character Bible and World Bible.
### Phase 2 — production planning
Scene/shot editor, duration calculator, prompt composer and continuity checks.
### Phase 3 — generation integration
Approved-shot queue mapped to existing task APIs, reference assets, retries and checkpoint resume.
### Phase 4 — review and delivery
Take review, export manifest, audio/subtitle planning and final assembly workflow.

## Acceptance criteria
- Existing app builds and tests without regressions.
- A project can be created, edited, closed and reopened without losing its Bible data.
- Characters, locations, scenes and shots have stable IDs and explicit links.
- Continuity issues identify the affected entities/shots and can be marked resolved.
- A shot cannot be queued until required prompt and reference validation passes, unless the user explicitly overrides a warning.
- API credentials never appear in exported project files.
- Existing task generation remains functional.

## First project seed
- Working title: التحوّل
- Source inspiration: Franz Kafka, *The Metamorphosis* (free adaptation; not a scene-by-scene reproduction).
- Language: Arabic.
- Target runtime: 15 minutes.
- Genre: psychological drama / existential horror / surrealism.
- Core question: هل قيمة الإنسان نابعة من وجوده وذاته، أم من فائدته للآخرين؟
- Transformation reveal: gradual — uncertainty and movement under covers, then partial limb/shell details, then a later full reveal.
- Core cast: Gregor, mother, sister, father.
- Visual continuity priority: same face, body proportions, wardrobe, room geography, recurring props, lighting progression and creature silhouette across shots.

## Immediate next engineering step
Inspect the current Vue app entry, routing/tab composition, store persistence and creative task payload contract. Then implement Phase 1 in isolated components and add tests before touching generation endpoints.

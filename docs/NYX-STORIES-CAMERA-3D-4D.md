# NYX STORIES — Camera 3D/4D Mixed Experience

## Product decision
The selected scope is **ALL** camera capabilities with a **MIXED** visual style: realistic, funny, fantastic, and futuristic. This supersedes the earlier “extreme-only” direction.

## User experience
NYX STORIES is a creative camera and story studio. It should offer a live preview, photo/video capture, effect browsing, favorites, editing, and story publishing. The interface should fit NYX GO's black, red, white/silver and gold visual identity.

## Effect families
1. Face transformation: face tracking, playful proportions, eye/mouth/cheek distortions, age-style makeovers, fantasy looks and character masks.
2. Body and motion effects: pose/body tracking where supported, motion trails, animated overlays, gesture-triggered effects and dance-reactive visuals.
3. 3D masks and objects: attached masks, accessories, creatures, wings, floating objects and spatial overlays anchored to tracked faces or surfaces.
4. Environment and world effects: virtual backgrounds, portals, themed scenes, weather-like visual overlays and scene transitions.
5. Magic and cinematic FX: fire/ice/lightning-style visual effects, particles, glow, holograms, glitch, clone/mirror effects and animated transitions.
6. Beauty and style: makeup, hair/accessory previews, color grading and realistic enhancement, always presented as visual previews rather than claims about real appearance.
7. Cartoon and fantasy transformations: stylized avatars, creatures, sci-fi and storybook looks.
8. Creator tools: effect intensity controls, presets, text, stickers, music/audio tracks with appropriate rights, trimming, filters, and reusable drafts.
9. Effect creator and sharing: user-created effect presets and sharing, subject to moderation, permissions and device capability.

## Meaning of “3D/4D”
“3D” means tracked masks/objects and spatial overlays. “4D” is a product label for animated, motion-reactive effects over time; it does not mean a fourth physical dimension. The app must not imply that every effect works on every device.

## Technical and safety requirements
- Build on-device camera preview and tracking using an Android-compatible, maintained face/pose/hand tracking and rendering stack selected during implementation.
- Request camera, microphone, and media permissions only when the user invokes the corresponding feature; explain each permission.
- Process camera frames on-device by default. Do not upload raw camera frames or biometric/face templates unless a clearly explained feature requires it and the user explicitly consents.
- Provide visible recording state, stop controls, and clear save/publish choices.
- Do not silently record, identify people, infer sensitive traits, or create deceptive impersonations. Provide safeguards and labels for AI-generated or heavily altered media where appropriate.
- Respect music, sticker, model, and effect licenses. Do not ship unlicensed commercial tracks or third-party assets.
- Provide graceful fallbacks for devices without depth sensors or sufficient GPU capability: 2D face effects and lighter overlays.
- Measure frame rate, memory, heat, battery use, camera lifecycle, and Android compatibility on real devices.
- Accessibility: effect names, reduced-motion option, intensity controls, and a simple way to disable all effects.

## Delivery phases
1. Camera foundation: permissions, preview, capture, gallery/draft flow, lifecycle and Android device testing.
2. Core tracking: face landmarks and a first set of lightweight 2D/3D masks.
3. Mixed effect library: realistic, funny, fantasy and futuristic packs, including motion-reactive effects.
4. Body/hand tracking and environment anchoring where supported by the device.
5. Creator studio, effect sharing, moderation and rights management.
6. Performance, privacy, accessibility and release validation.

## Acceptance criteria
- The camera opens only after user action and permission grant.
- Photo and video capture work on supported Android devices, with reliable save/cancel flows.
- At least one effect from each shipped family is tested on a real device; unsupported effects are clearly marked or gracefully unavailable.
- The UI distinguishes implemented effects from planned effects; no mock effect is presented as operational.
- No new backend, Render service, API base URL, Android application ID, or duplicate NYX assistant is introduced by this module.
- The camera feature integrates into the existing NYX GO app and existing backend architecture without changing production endpoints or settings.

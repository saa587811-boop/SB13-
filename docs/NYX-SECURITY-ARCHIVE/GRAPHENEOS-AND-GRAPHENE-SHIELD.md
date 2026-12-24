# NYX Security Archive — GrapheneOS & Graphene Shield

**Project:** Ghost Bus NYX AI  
**Archive:** GrapheneOS (upstream reference) + NYX Graphene Shield (Android-compatible companion)  
**Cost target:** free / open source where licensing permits  
**Status:** documentation and integration plan; this archive does not install GrapheneOS or claim that every OS-level feature is available inside an ordinary Android app.

## 1. Purpose and safety rule

Keep the upstream GrapheneOS project distinct from NYX Graphene Shield:

- **GrapheneOS** is a complete Android-based operating system with device-specific firmware, kernel, platform and verified-boot integration.
- **NYX Graphene Shield** is an application-level security dashboard for supported Android devices. It may inspect only information exposed by Android APIs and permissions granted by the user.
- Never label an OS-only capability as active on stock Android. Every check must report **Available**, **Unavailable on this device**, **Permission required**, or **Not verified**.
- Do not silently collect location, camera, microphone, contacts, messages, or identifiers. No hidden monitoring.

## 2. GrapheneOS first-party apps and components

Track the upstream projects and their licensing / release status before packaging or redistributing anything:

| Component | Purpose | NYX archive handling |
|---|---|---|
| Vanadium Browser + WebView | Hardened Chromium browser and WebView | Link to official project; do not pretend a generic Chromium WebView is Vanadium |
| Auditor + attestation service | Hardware-backed device integrity verification | OS/device-compatible only; no fake attestation |
| GrapheneOS Camera | Privacy/security-focused camera | Optional official app reference |
| PDF Viewer | Sandboxed hardened PDF reader | Optional official app reference |
| App Store | First-party app repository client | GrapheneOS distribution channel; not a generic Play Store replacement |
| Info | Device / system information app | OS component |
| Messaging | GrapheneOS messaging app | OS component; availability may vary by release |
| Speech Services | On-device text-to-speech | Optional component; check supported language/model |
| TalkBack | Accessibility screen reader | Accessibility component |
| AppCompatConfig | Compatibility configuration | OS-integrated configuration component |
| GmsCompatConfig | Sandboxed Google Play compatibility configuration | Only meaningful with GrapheneOS compatibility layer |
| Seedvault | Encrypted backup integration | Upstream project / current maintenance status must be checked before adoption |

Official upstream source and current component list: https://grapheneos.org/source  
Official features: https://grapheneos.org/features  
Usage guide: https://grapheneos.org/usage

## 3. GrapheneOS platform protections to catalogue

These are OS-level capabilities. They are **not** recreated by adding a normal app to a stock Android phone.

### Exploit mitigation and memory safety
- Hardened memory allocator (hardened_malloc)
- Memory Tagging Extension (MTE), only on supported hardware and builds
- Control-Flow Integrity (CFI) and stronger stack protections
- Reduced attack surface and hardened system components
- Restrictions on dynamic code loading and WebView JIT controls
- Stronger app, browser-renderer, media and OS sandboxing
- Kernel, SELinux and seccomp-bpf hardening
- Faster security patch integration / backports

### Boot, firmware and integrity
- Enhanced Verified Boot and rollback protections
- Hardware-backed attestation through Auditor
- Firmware / bootloader version and integrity checks
- Signed system component update verification
- Secure update and rollback mechanisms

### Privacy and permission controls
- Per-app Network permission
- Per-app Sensors permission
- Storage Scopes and Contact Scopes
- Camera and microphone access restrictions while locked
- USB-C / pogo-pin access restrictions while locked
- Location access indicator and privacy dashboard
- User profiles for separation of apps and data
- Sandboxed Google Play compatibility layer (optional; not privileged OS integration)

### Browser and web protections (Vanadium)
- Hardened Chromium and WebView
- Site isolation and sandboxing
- JavaScript JIT disabled by default with per-site controls
- Content filtering and tracking protections
- Reduced user-agent and client-hint exposure
- WebRTC IP handling controls
- WebGPU disabled by default
- Post-quantum hybrid TLS support as provided by the current upstream build

### OS usability and diagnostics
- Setup Wizard security checks
- User-controlled system and app log viewer / crash reporting
- Minimal bundled services and privacy-focused defaults
- Encrypted backup integration (Seedvault; check current upstream maintenance status)

Do not add unverified features such as a “duress PIN”, “automatic reboot”, or hardware MTE support as universal GrapheneOS features. Confirm against the current official documentation and device support before describing them.

## 4. NYX Graphene Shield — stock Android-compatible modules

Implement only through documented Android APIs, with user-visible permissions and honest limits:

| NYX module | Possible implementation | Limit |
|---|---|---|
| System Shield | Android version, security patch level, boot state signals where exposed | Cannot fully attest firmware on arbitrary devices |
| App Shield | Installed app inventory only with permitted visibility; package metadata | Android package visibility restrictions apply |
| Permission Shield | Runtime permission state and privacy dashboard shortcuts | Cannot silently revoke other apps' permissions |
| Network Shield | Connectivity state, transport, validated network; optional local VPN if explicitly enabled | No universal visibility into other apps' traffic without VPN |
| Camera / Mic Shield | Permission state, Android privacy indicators / user guidance | No covert recording or universal background sensor monitor |
| GPS Shield | Location permission state and user controls | Cannot inspect all other apps' location use on every Android build |
| Storage Shield | App-private storage, scoped storage, encrypted app data | Cannot read or encrypt arbitrary apps' private files |
| USB Shield | USB connection status where exposed and user guidance | OS-level locked-state USB blocking is not available to ordinary apps |
| Update Monitor | Android security patch level and update settings shortcut | Cannot install OEM firmware updates itself |
| Lock & Biometrics | BiometricPrompt / Android Keystore integration | Cannot change device PIN or bypass lock screen |
| Backup Shield | Export only app-owned data, encrypted using Android Keystore-backed keys | Whole-device backup requires OS/OEM support |
| Threat Monitor | Local rule-based checks and optional user-approved diagnostics | No claim of antivirus-grade or kernel-level detection |
| Log Viewer | App's own diagnostic logs and user-exported reports | No unrestricted system log access on production Android |
| Profile & Privacy Guide | Explain Android multi-user / work profile settings | Cannot create every profile type on all devices |

### Status vocabulary
- **AVAILABLE:** implemented and verified on this device.
- **PERMISSION REQUIRED:** feature needs a permission or user-enabled special access.
- **LIMITED:** Android/OEM restrictions prevent full coverage.
- **GRAPHENEOS ONLY:** requires a compatible GrapheneOS installation.
- **NOT IMPLEMENTED:** documented plan only; do not show as active.

## 5. Device compatibility and installation

Before any installation advice:
1. Check the exact device model and official GrapheneOS supported-device list.
2. Do not unlock the bootloader or flash firmware as a casual app-install step; this can erase data and can make a device unbootable if unsupported.
3. Do not claim GrapheneOS supports a Redmi 15C unless the official supported-device list explicitly includes that exact model.
4. Keep NYX Graphene Shield useful on stock Android without pretending it turns Android into GrapheneOS.

Official install and device support: https://grapheneos.org/install/

## 6. Licensing, cost and supply-chain policy

- Prefer official upstream repositories and free/open-source components.
- Verify each repository's current license before copying, modifying, bundling or redistributing code/APKs.
- Preserve copyright notices, licenses, source links and required notices.
- Never bundle modified or unsigned security APKs as if they were official GrapheneOS releases.
- No paid subscription is required for this archive. Optional third-party hosting, VPN or AI services may have separate costs; keep them optional and disclose them.

## 7. Acceptance checklist

- [ ] GrapheneOS upstream app/component inventory checked against official source page.
- [ ] OS-only capabilities clearly separated from NYX app capabilities.
- [ ] Device support checked against official supported-device list.
- [ ] Android permissions are explicit, minimal and revocable.
- [ ] No hidden camera, microphone, GPS, contact or message collection.
- [ ] Every dashboard status is based on a real API check, not a decorative green indicator.
- [ ] Tests cover permission denied, API unavailable, offline and unsupported-device states.
- [ ] License and provenance recorded for every imported dependency.
- [ ] APK branding remains **Ghost Bus NYX AI**; no old SB13 label or package assumptions are silently carried over.

## 8. Official references

- https://grapheneos.org/
- https://grapheneos.org/features
- https://grapheneos.org/usage
- https://grapheneos.org/source
- https://grapheneos.org/install/
- https://github.com/GrapheneOS

**Archive note:** This file is a structured inventory and implementation specification. It is not a copy of the GrapheneOS operating system, does not contain its complete source code, and does not mean these components have been integrated into the APK.

# Studio redesign

22 December 2026 · Kairi, Sora and Riku

## Design decisions

The [2D Studio direction](context/2026-12-22-studio-2d.md) supersedes the old 3D room. We kept the four tasks and the original [design notes](context/DESIGN-NOTES.md). Sora’s [Awwwards transition study](STUDIO-TRANSITIONS.md) informed the way each choice carries through to the next screen.

- Kairi drew a mountain landscape with PCN’s broadcast rings around its sun. Series fans out a stack of pages. One-shot collapses it into a single red print with a comet. Art lays paint over the landscape. Work gathers the pages into a file.
- Following Sora’s observations of Mario Roudil’s list and Seasoned’s page turn, each sheet moves 32 ms after its neighbor. The selected ink color carries into the heading. The folded print remains in view while the writer works. The same menu and controls work with all motion off.
- The first version Riku tested left little room on compact phones. He also caught a print moving halfway below the viewport beside long galleries. The revised composition uses available screen height to keep its place independent of list length.

## Author tools

- Each station keeps its fields mounted. Leaving a station and returning during the same visit preserves title, format, synopsis and file selection. Arrow keys and Escape respect open dialogs and native form controls. The index restores focus to the task the author just left.
- Single pieces and serialized stories retain their separate creation paths. Saved drafts with work and node IDs open the relevant editor directly. Deleting a draft now asks for confirmation.
- Art upload appears ahead of the gallery. A React form reset used to clear the visibility, password and file on opening spelling review. Review now preserves the native inputs, requires a password for locked work and uses a modal dialog with Escape and focus return.
- Visual publication now reviews the latest saved title and summary. The former review could replace recent edits with older text when publishing.

## Verification

Riku’s disposable local author fixture reproduced both publication defects and confirmed the fixes. It also checked spelling replacement, keyboard return, simulated locked upload and deletion, page order, and retention of form fields after switching stations. These checks use simulated services and leave member records untouched.

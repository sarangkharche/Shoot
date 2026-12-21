# Craft and usability research

Reviewed on 16 October 2026 for Shoot's existing web interface. This research informs the [design contract](design-spec.md). It does not replace that contract or establish a universal formula for beautiful interfaces.

## Direction

This record describes the original visual styles. V3 keeps the compact dashboard and uses the typefaces in the [design spec](design-spec.md). Improve the relationships between elements, the consistency of repeated roles and the continuity of real tasks. Preserve useful information while removing unnecessary waiting and ambiguity.

The landing introduces the kit. Account pages support one focused task. The dashboard supports repeated work. The component gallery supports visual inspection. These surfaces need related rules with different density rather than one identical layout.

## Perception and space

| Evidence | Application in Shoot | Limit |
| --- | --- | --- |
| [Wertheimer, Laws of Organization in Perceptual Forms, 1923](https://www.yorku.ca/pclassic/Wertheimer/Forms/forms.htm) describes how proximity, similarity and the surrounding arrangement influence perceptual grouping. | Keep labels near their controls. Align repeated actions. Give distinct groups more separation than the elements inside each group. | A perceptual principle does not specify a CSS gap or a preferred grid unit. |
| [Pelli and Tillman, The uncrowded window of object recognition, 2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2772078/) reviews evidence that nearby features can interfere with object recognition, especially away from fixation. | Avoid crowding small adjacent actions. Preserve clear silhouettes and a readable distinction between primary text, metadata and controls. | Laboratory findings about visual crowding cannot be converted directly into a dashboard padding value. |
| [Nielsen Norman Group, Proximity Principle in Visual Design](https://www.nngroup.com/articles/gestalt-proximity/) shows how spacing communicates relationships and how responsive rearrangement can break those relationships. | Use a small interval within a preference group and a larger interval between groups. Keep actions beside the content they affect when the layout stacks. | More empty space is not automatically better. Excess separation can hide a relationship. |
| [Nielsen Norman Group, Visual Hierarchy](https://www.nngroup.com/articles/visual-hierarchy-ux-definition/) explains how size, contrast and grouping direct attention. | Keep one clear page title, quiet section headings and a limited set of text roles. Use weight and alignment together with size. | This is design guidance rather than a measured usability result for Shoot. |

Shoot uses its existing 4px spacing scale as a practical consistency tool. The important relationship is semantic: 8px joins a preference heading to its control, 16px separates form fields and 24px or 32px separates larger groups. Content and available space decide which interval applies. Equal padding everywhere weakens hierarchy.

## Typography and writing

| Evidence | Application in Shoot | Limit |
| --- | --- | --- |
| [Butterick, Line length](https://practicaltypography.com/line-length.html) recommends controlling the number of characters in a line rather than relying on physical width alone. | Keep explanatory prose around 65 characters per line where space permits. Keep forms narrow and left aligned within the working frame. | Reading prose and scanning a compact table have different needs. The recommendation is not a mandatory width for every label. |
| [Butterick, Line spacing](https://practicaltypography.com/line-spacing.html) relates leading to size and the apparent size of the chosen face. | Tune line height with the actual Schibsted text. Make the dashboard's 13px body and control role consistently 20px high and its 12px metadata role 16px high. | Print recommendations do not establish a universal web ratio. Shoot's exact values are a product decision checked in the browser. |
| [Baymard, Field Label UX](https://baymard.com/research-articles/mobile-form-usability-label-position) reports usability benefits from labels above mobile fields with nearby supporting information. | Keep persistent labels above fields. Associate help and errors with the relevant field and retain the full available input width. | The research concerns forms in commerce. Applying it to account and Settings forms is a reasoned transfer. |
| [Morkes and Nielsen, Concise, Scannable and Objective, 1997](https://www.nngroup.com/articles/concise-scannable-and-objective-how-to-write-for-the-web/) compares writing styles in controlled website tasks. | Name the action, state the problem accurately and keep recovery instructions short. Show sample data and its scope honestly. | The study's reported improvements are specific to its tasks. They are not a predicted percentage improvement for Shoot. |

The interface retains a compact scale for repeated work. Larger text belongs to the landing, account headings and key figures. Consistent roles matter more than forcing every surface to the same size. Setup commands must also work when copied: attractive code samples cannot compensate for invalid commands.

## Input, adaptation and accessibility

| Evidence | Application in Shoot | Limit |
| --- | --- | --- |
| [WCAG 2.2 target size minimum](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum) defines a 24 by 24 CSS pixel minimum with specified exceptions. [Enhanced target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) uses 44 by 44 CSS pixels. | Check actual adjacent targets. Give coarse pointer navigation and small actions more room while retaining compact icon artwork. | The 44px enhanced criterion is Level AAA. It must not be presented as the Level AA minimum. |
| [WCAG resize text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) and [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) require usable enlargement and narrow layouts with defined exceptions. | Review 200 percent enlargement, a 320px viewport, long labels, forms and overlays. Use wrapping and scrolling deliberately. | A viewport screenshot alone does not verify touch gestures, a screen reader or physical devices. |
| [WCAG text spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) requires content to remain available when people override line, paragraph, word and letter spacing. | Exercise the documented overrides and fix clipping or overlap in task critical content. | These are supported user overrides, not compulsory default typography values. |

Keyboard continuity is part of craft. A changed tab must remain reachable and focused. Closing a dialog should return to an appropriate surviving control. Keyboard option movement needs an accessible representation rather than a visual highlight alone. A pending save must preserve the person's latest work.

## Motion and responsiveness

| Evidence | Application in Shoot | Limit |
| --- | --- | --- |
| [Apple Human Interface Guidelines, Motion](https://developer.apple.com/design/human-interface-guidelines/motion?changes=l_9_3) recommends purposeful, brief feedback, fewer animations for frequent actions and cancellation where possible. | Use short motion to explain selection, disclosure and overlay origin. Show menu content with its panel. Keep frequent actions immediately usable. | The principles transfer to a web tool. They do not require reproducing Apple's visual system. |
| [WCAG animation from interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) describes disabling nonessential motion triggered by interaction. | Respect reduced motion while retaining clear state, text and focus feedback. | This criterion is Level AAA. Reduced motion checks alone do not establish full accessibility conformance. |
| [Nielsen Norman Group, Website Response Times](https://www.nngroup.com/articles/website-response-times/) relates delays to perceived immediacy, flow and attention. | Acknowledge input immediately. Keep existing content visible during later refreshes. Avoid staged entrances and artificial minimum waits. | The familiar response time bands are contextual guidance rather than universal cutoffs. |
| [web.dev, Interaction to Next Paint](https://web.dev/articles/inp) explains interaction latency and a good threshold of 200ms at the 75th percentile of visits. | Inspect input delay, main thread work and feedback. Compare production assets before and after route splitting. | Local lab timings do not establish field INP, production network performance or results on a slower physical device. |
| [React's deferred value guidance](https://react.dev/reference/react/useDeferredValue) pairs immediate input with interruptible result rendering. [Memo](https://react.dev/reference/react/memo) can skip unchanged component renders. | Defer gallery filtering without a fixed timer and keep unchanged live previews stable during navigation updates. | These mechanisms do not remove the cost of mounting all examples or guarantee a particular latency. |

Shoot's overlay opacity leads the remaining movement so content becomes readable early. Existing responsive Dialog timing stays intact. Frequent copy and selection feedback should settle promptly. Drawer backdrops dim without an animated blur. Charts retain their own useful explanatory motion unless evidence shows a problem.

## Applying the research

1. Correct shared type roles and local grouping before adding decoration.
2. Preserve task continuity, keyboard focus and truthful pending states.
3. Remove unnecessary animation delay and reduce initial route work using existing dependencies.
4. Verify the rendered result, copied commands, responsive geometry and recovery behavior.
5. Record what was measured and what remains unverified in the [craft audit](craft-audit.md).

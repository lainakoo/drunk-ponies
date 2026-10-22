# Beehiiv Newsletter Modal Embed Integration

Integrate the official Beehiiv subscription form (`0b166480-8837-41f6-9e85-6f71a3b03ad2`) into an interactive, high-contrast modal popup across the Drunk Ponies website, connecting all navigation header, footer, and page links to open the on-site signup flow.

## User Review & Critical Decisions

> [!IMPORTANT]
> The placement and link behaviors were confirmed during Phase 1 interactive clarification:
> - **Display Mode**: Interactive popup modal when clicking newsletter links across the site.
> - **Navigation Action**: Header, footer, and in-page newsletter links will trigger the on-site modal directly rather than redirecting away from the website.

- **Confirmed Decision 1**: Implement a custom `NewsletterModal` component styled in black all-lowercase Arial with zine aesthetic, backdrop dismissal, escape-key listener, and smooth motion entry.
- **Confirmed Decision 2**: Wire `onNewsletterClick` handler into `Header`, `Footer`, and page buttons (`/`, `/about`, `/apply`, `/terms`, `/success`).
- **Confirmed Decision 3**: Retain a subtle external fallback link (`news.drunkponies.com`) within the modal in case third-party tracking or script blockers prevent Beehiiv script execution.

---

## 1. Overview & Core Concept

- **What It Does**: Allows visitors to subscribe to Drunk Ponies updates, releases, and artist announcements without leaving the site. Clicking "newsletter" anywhere in the app displays an on-screen dialog containing the interactive Beehiiv subscribe embed.
- **Target Audience**: Fans, artists, collaborators, and industry partners visiting Drunk Ponies who want regular updates on label releases, artist signees, and merch drops.
- **Key Value**: Drastically reduces signup friction by eliminating cross-domain navigation, keeping users immersed in the Drunk Ponies aesthetic.

---

## 2. User Experience & Visual Design

### Key User Flows
1. **Triggering the Modal**: User clicks "newsletter" in the sticky top header, the footer links dock, or the landing page quick links.
2. **Display & Loading**: A frosted backdrop (`bg-black/60`) dims the page. The modal box appears with a spring scale/fade animation. While the Beehiiv embed script fetches and loads the form, a subtle minimalist skeleton animation is displayed to eliminate layout shift.
3. **Form Completion**: User enters their email and submits within the Beehiiv widget.
4. **Dismissal**: User can close the modal at any time via the `[x]` top-right button, pressing the `Escape` key, or clicking the backdrop overlay.

### Visual Identity & Theme
- **Aesthetic Direction**: Minimalist indie zine / high-contrast brutalist (matching `EmailModal` and the site design).
- **Color Palette & Styling**:
  - Container: White background with a solid `1px` or `2px` black border and brutalist hard drop shadow (`shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]`).
  - Typography: Black all-lowercase Arial (`font-['Arial',sans-serif] lowercase text-black`).
  - Badge: Crisp `newsletter` badge tag in solid black or bordered box.
- **Interactive Feedback**:
  - Backdrop blur (`backdrop-blur-xs`) and spring entrance (`scale: 0.96` to `1`, `opacity: 0` to `1`).
  - Tactile close button with inverted hover (`hover:bg-black hover:text-white`).

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: React Lifecycle & Script Injection for Beehiiv**
  - *Chosen Approach*: Mount a dedicated container in `NewsletterModal` that dynamically injects the Beehiiv script element (`https://subscribe-forms.beehiiv.com/v3/loader.js`) with attribute `data-beehiiv-form="0b166480-8837-41f6-9e85-6f71a3b03ad2"` upon modal opening, and cleans it up when unmounted.
  - *Why*: Prevents unnecessary background network requests and third-party scripts from running on page load when the user hasn't opened the newsletter modal.
- **Decision 2: Direct URL Support (`/newsletter`, `/news`)**
  - *Chosen Approach*: If a user directly visits `drunkponies.com/newsletter` or `drunkponies.com/news`, automatically open the homepage with the newsletter modal active so shared links still open the signup form.
- **Decision 3: Global State Management for Modals**
  - *Chosen Approach*: Manage `isNewsletterModalOpen` state in `App` and pass trigger callbacks to `Header`, `Footer`, and subpages.

---

## 4. Technical Architecture & Component Structure

### Architecture & Component Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                           App.tsx                           │
│  State: isNewsletterModalOpen, isEmailModalOpen, rawPath    │
└──────────────┬───────────────────────────────┬──────────────┘
               │                               │
               ▼                               ▼
      ┌─────────────────┐             ┌─────────────────┐
      │   Header.tsx    │             │   Footer.tsx    │
      │ onNewsletter... │             │ onNewsletter... │
      └────────┬────────┘             └────────┬────────┘
               │                               │
               └───────────────┬───────────────┘
                               │
                               ▼
               ┌───────────────────────────────┐
               │     NewsletterModal.tsx       │
               │  - Beehiiv Script Loader      │
               │  - Form Container Element     │
               │  - Shimmer / Skeleton State   │
               │  - Fallback Direct Link       │
               └───────────────────────────────┘
```

### Component Details
1. **`src/components/NewsletterModal.tsx`**:
   - Accepts `isOpen: boolean` and `onClose: () => void`.
   - Uses `motion/react` for smooth enter/exit animations.
   - Embeds `<script async src="https://subscribe-forms.beehiiv.com/v3/loader.js" data-beehiiv-form="0b166480-8837-41f6-9e85-6f71a3b03ad2"></script>`.
   - Listens for `keydown` (Escape key) and manages body scroll lock when open.
2. **`src/components/Header.tsx`**:
   - Add optional `onNewsletterClick?: () => void` prop.
   - When provided, replaces the external navigation link with a button triggering the modal.
3. **`src/components/Footer.tsx`**:
   - Add optional `onNewsletterClick?: () => void` prop.
   - Updates both the text navigation link and the newsletter social icon in the dock to open the modal.
4. **`src/App.tsx`**:
   - Manages `isNewsletterModalOpen` state across pages (`/`, `/about`, `/apply`, `/terms`, `/success`).
   - Mounts `<NewsletterModal isOpen={isNewsletterModalOpen} onClose={() => setIsNewsletterModalOpen(false)} />`.

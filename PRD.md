# PRD: Elite Business/Agency Vitrine Platform

## 1. Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18+ with Vite |
| Language | TypeScript (TSX) |
| Routing | React Router v6 |
| Styling | Tailwind CSS + CSS Modules |
| Animations | Framer Motion |
| i18n | react-i18next + i18next |
| State | Zustand (lightweight) |
| Forms | React Hook Form + Zod |
| Icons | Lucide React |
| HTTP | Axios |
| Rich Text | TipTap |
| Charts | Recharts (admin) |

---

## 2. Project Structure

```
src/
├── components/
│   ├── ui/               # Button, Input, Modal, Card, Badge, Tabs, Accordion, Toast, Skeleton, Pagination, Tooltip, Dropdown, Toggle, Avatar, DataTable, FileUpload, RichTextEditor, ColorPicker, DatePicker, Select, Checkbox, Radio, Textarea
│   ├── layout/           # Header, Footer, Navigation, MobileMenu, Breadcrumbs, PageWrapper, Container, Section, AdminLayout, Sidebar, TopBar
│   ├── sections/         # Hero, TrustBar, ServicesGrid, PortfolioGrid, TeamGrid, TestimonialsCarousel, BlogGrid, CTASection, ContactForm, Stats, Timeline, FAQ, Newsletter, AboutPreview, FeaturedPosts, ProcessSection, VideoBackground, ParallaxSection, AnimatedSection, ScrollProgress
│   ├── features/         # LanguageSwitcher, ThemeToggle, ScrollToTop, ParticleBackground, VideoModal, BeforeAfterSlider, CaseStudyModal
│   └── admin/            # FormBuilder, MediaUploader, SEOEditor, TranslationEditor, ContentEditor, AnalyticsWidget, ActivityLog, UserManager
├── pages/
│   ├── public/           # Home, About, Services, Portfolio, PortfolioDetail, Team, Testimonials, Blog, BlogPost, Contact, NotFound
│   └── admin/            # Dashboard, ContentManager, PortfolioManager, BlogManager, TeamManager, ServicesManager, TestimonialsManager, MediaLibrary, Settings, Login
├── hooks/                # useScrollAnimation, useInView, useLanguage, useTheme, useMediaQuery, useFetch, useForm
├── contexts/             # LanguageContext, ThemeContext, AuthContext, ToastContext
├── i18n/                 # en/, fr/, ar/ (translation JSONs)
├── lib/                  # api.ts, utils.ts, constants.ts, validators.ts
├── types/                # index.ts (all TypeScript interfaces)
├── assets/               # images, fonts, icons
└── styles/               # globals.css, tailwind.config.ts, fonts.css
```

---

## 3. Public Pages — Full Breakdown

### 3.1 Home Page
| Section | Components | Details |
|---|---|---|
| Hero | Hero, VideoBackground/ParticleBackground | Animated headline, subheadline, dual CTA, scroll indicator, parallax bg |
| TrustBar | TrustBar | Client logos carousel, key stats (projects, clients, years, awards) |
| Services Preview | ServicesGrid | 6 service cards with icons, hover effects, link to services page |
| About Preview | AboutPreview, AnimatedSection | Image + text split, mission statement, link to about |
| Featured Portfolio | PortfolioGrid | 4 featured projects with category filter, case study modal |
| Process | ProcessSection | 4-step methodology with icons and connecting lines |
| Testimonials | TestimonialsCarousel | Auto-rotating carousel with client quotes, photos, ratings |
| Blog Preview | FeaturedPosts | 3 latest blog posts with images, dates, read time |
| CTA | CTASection | Bold headline, contact button, phone number, background pattern |

### 3.2 About Page
| Section | Details |
|---|---|
| Hero | Page title, breadcrumb, background image |
| Story | Company history, mission, vision, values grid |
| Timeline | Interactive vertical timeline of key milestones |
| Stats | Animated counters (projects delivered, team size, countries, satisfaction) |
| Team Preview | 4 key team members with modal for full bio |
| Values | 4 value cards with icons |
| CTA | "Work with us" section |

### 3.3 Services Page
| Section | Details |
|---|---|
| Hero | Page title, breadcrumb |
| Service Categories | 3-4 category tabs with icons |
| Detailed Services | 6-8 service cards with icon, description, features list, deliverables |
| Process | 5-step engagement process (Discovery, Strategy, Design, Development, Launch) |
| Pricing | 3 pricing tiers (Starter, Professional, Enterprise) with feature comparison |
| FAQ | Accordion with 8-10 common questions |
| CTA | "Start your project" section |

### 3.4 Portfolio Page
| Section | Details |
|---|---|
| Hero | Page title, breadcrumb |
| Filter Bar | Category filter (All, Web, Branding, Mobile, Marketing), sort dropdown |
| Portfolio Grid | 9-12 project cards with image, title, category, hover overlay |
| Case Study Modal | Full case study: challenge, solution, results, images, testimonial, next project link |
| CTA | "Start your project" section |

### 3.5 Portfolio Detail Page
| Section | Details |
|---|---|
| Hero | Project title, category, client, date, hero image |
| Overview | Challenge, approach, solution |
| Results | Metrics with animated counters |
| Gallery | Image grid with lightbox |
| Testimonial | Client quote |
| Next Project | Link to next portfolio item |

### 3.6 Team Page
| Section | Details |
|---|---|
| Hero | Page title, breadcrumb |
| Team Grid | 8-12 member cards with photo, name, role, social links |
| Member Modal | Full bio, skills, projects, contact |
| Join Us | Open positions, culture description, application CTA |

### 3.7 Testimonials Page
| Section | Details |
|---|---|
| Hero | Page title, breadcrumb |
| Stats | Average rating, total reviews, client retention |
| Testimonial Grid | 9-12 testimonial cards with photo, name, role, company, quote, rating |
| Video Testimonials | Embedded video players (3-4) |
| Client Logos | Grid of client company logos |

### 3.8 Blog Page
| Section | Details |
|---|---|
| Hero | Page title, breadcrumb |
| Featured Post | Large card with image, title, excerpt, date |
| Search & Filter | Search bar, category pills, tag cloud |
| Blog Grid | 6-9 post cards with image, title, excerpt, date, read time, author |
| Newsletter | Email signup with validation |
| Pagination | Page numbers or load more |

### 3.9 Blog Post Page
| Section | Details |
|---|---|
| Hero | Title, author, date, read time, hero image |
| Content | Rich text with headings, images, quotes, code blocks |
| Author Box | Photo, name, bio, social links |
| Share | Social share buttons (Twitter, LinkedIn, Facebook) |
| Related Posts | 3 related articles |
| Comments | Comment form + comment list (optional) |

### 3.10 Contact Page
| Section | Details |
|---|---|
| Hero | Page title, breadcrumb |
| Contact Form | Name, email, phone, subject, message, file upload, validation |
| Contact Info | Address, phone, email, business hours |
| Map | Embedded Google Map with office location |
| Offices | 2-3 office locations with addresses |
| FAQ | 5-6 contact-related questions |

---

## 4. Admin Panel — Full Breakdown

### 4.1 Login Page
- Email + password form
- "Remember me" checkbox
- Forgot password link
- Redirect to dashboard on success

### 4.2 Dashboard
| Widget | Details |
|---|---|
| Stats Cards | Total projects, blog posts, team members, messages |
| Recent Activity | Latest 5-10 actions (created, updated, deleted) |
| Analytics Chart | Page views, visitors (last 30 days) line chart |
| Quick Actions | "New Project", "New Post", "New Team Member" buttons |
| Pending Items | Testimonials awaiting approval, comments moderation |

### 4.3 Content Manager
- Visual page section editor (drag-and-drop ordering)
- Edit hero text, about section, mission, vision
- Toggle section visibility
- Preview changes before publishing

### 4.4 Portfolio Manager
- DataTable with all projects (search, filter, sort)
- Create/Edit form: title, slug, client, category, description, challenge, solution, results, images, featured toggle, date
- Image upload with drag-and-drop, crop, alt text
- Bulk actions (delete, feature, unfeature)

### 4.5 Blog Manager
- DataTable with all posts (search, filter by category, sort)
- Create/Edit form: title, slug, excerpt, content (TipTap rich text), category, tags, featured image, publish date, status (draft/published), SEO fields
- Media library integration
- Auto-save drafts

### 4.6 Team Manager
- Grid of team members with photos
- Create/Edit form: name, role, bio, photo, social links, skills, order
- Drag-and-drop reordering

### 4.7 Services Manager
- List of services with categories
- Create/Edit form: title, description, icon, features list, category, order
- Pricing tier management

### 4.8 Testimonials Manager
- List of testimonials with approval status
- Create/Edit form: client name, role, company, quote, photo, rating, approved toggle
- Approve/reject workflow

### 4.9 Media Library
- Grid view of all uploaded images
- Upload (drag-and-drop, multi-file)
- Folder organization
- Image optimization status
- Copy URL, delete, edit alt text

### 4.10 Settings
| Tab | Details |
|---|---|
| General | Site name, logo, favicon, contact info, social links |
| i18n | Manage translations per language, add/edit keys |
| SEO | Default meta title, description, keywords, OG image, sitemap |
| Theme | Primary color, secondary color, font family, border radius |
| Users | Admin user management (create, edit, roles, delete) |
| Email | SMTP configuration, email templates |

---

## 5. Component Library (Full List)

### UI Components (30+)
`Button` `Input` `Textarea` `Select` `Checkbox` `Radio` `Toggle` `Modal` `Drawer` `Tooltip` `Badge` `Card` `Avatar` `Dropdown` `Tabs` `Accordion` `Pagination` `Skeleton` `Toast` `DataTable` `FileUpload` `RichTextEditor` `ColorPicker` `DatePicker` `ProgressBar` `Alert` `Breadcrumb` `SearchInput` `TagInput` `ImageCropper` `VideoPlayer` `Lightbox`

### Layout Components (10+)
`Header` `Footer` `Navigation` `MobileMenu` `Breadcrumbs` `PageWrapper` `Container` `Section` `Grid` `AdminLayout` `Sidebar` `TopBar`

### Section Components (15+)
`Hero` `TrustBar` `ServicesGrid` `PortfolioGrid` `TeamGrid` `TestimonialsCarousel` `BlogGrid` `CTASection` `ContactForm` `Stats` `Timeline` `FAQ` `Newsletter` `AboutPreview` `FeaturedPosts` `ProcessSection` `VideoBackground` `ParallaxSection` `AnimatedSection` `ScrollProgress`

### Feature Components (8+)
`LanguageSwitcher` `ThemeToggle` `ScrollToTop` `ParticleBackground` `VideoModal` `BeforeAfterSlider` `CaseStudyModal` `CookieConsent`

### Admin Components (10+)
`FormBuilder` `MediaUploader` `SEOEditor` `TranslationEditor` `ContentEditor` `AnalyticsWidget` `ActivityLog` `UserManager` `RoleEditor` `EmailTemplateEditor`

---

## 6. i18n Architecture

```
i18n/
├── en/
│   ├── common.json      (buttons, labels, navigation)
│   ├── home.json        (home page content)
│   ├── about.json
│   ├── services.json
│   ├── portfolio.json
│   ├── team.json
│   ├── blog.json
│   ├── contact.json
│   └── admin.json
├── fr/
│   └── (same structure)
├── ar/
│   └── (same structure)
└── index.ts             (i18next config, language detection)
```

- Language switcher in header (EN | FR | AR)
- RTL layout support for Arabic (CSS logical properties + `dir="rtl"`)
- Language persisted in localStorage
- URL-based language prefix optional (`/en/`, `/fr/`, `/ar/`)

---

## 7. Database Schema (Admin Panel)

```
users              (id, name, email, password_hash, role, avatar, created_at)
pages              (id, slug, title, meta_title, meta_description, is_published)
sections           (id, page_id, type, content_json, order, is_visible)
services           (id, title, slug, description, icon, features_json, category, order)
portfolio_items    (id, title, slug, client, category, description, challenge, solution, results_json, images_json, featured, date, status)
blog_posts         (id, title, slug, excerpt, content, author_id, category_id, tags_json, featured_image, status, published_at, seo_json)
blog_categories    (id, name, slug, description)
blog_tags          (id, name, slug)
team_members       (id, name, role, bio, photo, social_json, skills_json, order)
testimonials       (id, client_name, role, company, quote, photo, rating, approved)
media              (id, filename, url, alt_text, folder, size, mime_type, uploaded_by, created_at)
settings           (id, key, value_json)
messages           (id, name, email, phone, subject, message, is_read, created_at)
```

---

## 8. API Endpoints (Admin)

```
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me

CRUD   /api/pages
CRUD   /api/sections
CRUD   /api/services
CRUD   /api/portfolio
CRUD   /api/blog/posts
CRUD   /api/blog/categories
CRUD   /api/blog/tags
CRUD   /api/team
CRUD   /api/testimonials
CRUD   /api/media
CRUD   /api/settings
CRUD   /api/users
GET    /api/messages
PATCH  /api/messages/:id/read
GET    /api/analytics
```

---

## 9. Design System

| Token | Value |
|---|---|
| Primary | `#6C5CE7` (violet) |
| Secondary | `#00CEC9` (teal) |
| Accent | `#FD79A8` (pink) |
| Dark | `#0A0A0F` |
| Light | `#FFFFFF` |
| Font | Inter (body) + Sora (headings) |
| Border Radius | `12px` cards, `8px` buttons, `9999px` pills |
| Shadows | Layered soft shadows |
| Spacing | 8px base grid |

---

## 10. Implementation Phases

| Phase | Scope | Duration |
|---|---|---|
| **Phase 1** | Project setup, Vite + React + TS, Tailwind, routing, i18n skeleton, layout components (Header, Footer, Navigation) | Week 1 |
| **Phase 2** | UI component library (all 30+ components), design system tokens, dark/light theme | Week 2 |
| **Phase 3** | Public pages: Home, About, Services, Portfolio, Team, Testimonials | Week 3-4 |
| **Phase 4** | Public pages: Blog (listing + detail), Contact, NotFound | Week 5 |
| **Phase 5** | Admin panel: Auth, Dashboard, Content Manager, all CRUD managers | Week 6-7 |
| **Phase 6** | Media Library, Settings, i18n management, SEO tools | Week 8 |
| **Phase 7** | Animations (Framer Motion), scroll effects, polish, performance optimization | Week 9 |
| **Phase 8** | Testing, accessibility audit, SEO audit, bug fixes, deployment | Week 10 |

---

## 11. Key Technical Decisions

- **Vite** over CRA for faster builds and HMR
- **Tailwind CSS** for utility-first styling with custom design tokens
- **Framer Motion** for scroll-triggered animations, page transitions, and micro-interactions
- **Zustand** over Redux — simpler, less boilerplate
- **React Hook Form + Zod** for type-safe forms with validation
- **TipTap** for rich text editing in admin panel
- **CSS logical properties** for RTL support (Arabic)
- **Lazy loading** for pages and heavy components
- **Image optimization** with WebP/AVIF, responsive srcset

---

## 12. Non-Functional Requirements

| Requirement | Target |
|---|---|
| Performance | Lighthouse score 90+ on all pages |
| Accessibility | WCAG 2.1 AA compliance |
| SEO | Semantic HTML, meta tags, structured data, sitemap.xml, robots.txt |
| Security | HTTPS, CSP headers, XSS protection, CSRF tokens, rate limiting |
| Responsive | Mobile-first, breakpoints at 640px, 768px, 1024px, 1280px |
| Browser Support | Chrome, Firefox, Safari, Edge (last 2 versions) |
| Uptime | 99.9% SLA |

---

## 13. Deployment

- **Platform**: Vercel or Netlify (public site), VPS/Cloud (admin API)
- **CI/CD**: GitHub Actions — lint, typecheck, build, test on PR
- **Staging**: Preview deployments per branch
- **Production**: Main branch auto-deploy with approval gate
- **Monitoring**: Sentry (errors), Vercel Analytics (performance), UptimeRobot (availability)

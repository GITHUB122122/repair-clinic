Build a premium, responsive frontend website for Repair Clinic, a Belgian home appliance repair company.

Use the supplied design reference as the primary visual source. Maintain its distinctive visual identity, section composition, colours, typography and layout.

This is a standalone frontend project intended for client demonstration and future Laravel integration by a separate backend developer.

## Technology Stack

Use exclusively:

- HTML5
- CSS3
- Vanilla JavaScript
- Bootstrap 5
- Bootstrap Icons

Do not introduce React, Next.js, Tailwind, PHP, Laravel, npm dependencies or unnecessary frameworks.

The website must run locally through Live Server without a build process.

## Project Structure

Maintain a clean, scalable structure:

- index.html
- assets/css/style.css
- assets/css/responsive.css
- assets/css/animations.css
- assets/js/main.js
- assets/js/booking.js
- assets/images/
- assets/vendor/
- README.md
- .gitignore

Keep HTML, CSS and JavaScript separate. Use relative asset paths so the website works locally and on static hosting platforms.

## Design Rules

- Follow the approved reference design closely.
- Maintain the navy, orange, white and warm ivory colour palette.
- Preserve the asymmetric hero composition.
- Use realistic, professional photography.
- Use Bootstrap for responsive layouts and functional components, not default visual styling.
- Avoid generic Bootstrap templates and AI-generated design aesthetics.
- Maintain consistent typography, spacing, colours and component styling.
- Do not introduce unnecessary gradients, decorative blobs or excessive shadows.
- Never use the entire reference screenshot as a website background.

## Responsive Design

Implement responsive behaviour for:

- Mobile phones
- Tablets
- Laptops
- Desktop monitors

Verify layouts at 320px, 375px, 390px, 768px, 1024px, 1440px and 1920px.

Prevent horizontal overflow, clipped text, overlapping components and broken layouts.

Ensure all interactive controls support both touch and mouse input.

## Animations and Interactivity

Use lightweight CSS and vanilla JavaScript for:

- Hero entrance animations
- Scroll-triggered reveals
- Smooth navigation
- Button micro-interactions
- Interactive appliance selection
- Service card hover effects
- Mobile navigation
- FAQ accordion
- Review carousel
- Appointment booking modal

Keep animations subtle, smooth and professional.

Respect prefers-reduced-motion and prioritise performance.

## Content Rules

- Use natural Dutch website copy.
- Preserve verified business information.
- Do not invent reviews, certifications, prices or guarantees.
- Clearly identify unverified content and temporary placeholders.
- Remove AI-looking em dashes and en dashes from visible website copy.
- Preserve necessary code hyphens, URLs and legitimate compound words.

## Backend Integration Rules

The Laravel backend will be developed separately.

- Keep frontend components easy to convert into Blade templates.
- Organise sections clearly for developer handover.
- Keep dynamic content and integration points identifiable.
- Implement frontend form validation.
- Do not simulate successful real-world bookings.
- Do not transmit or persist customer information.
- Document required backend integration points in README.md.

## ECC Workflow

Use installed Everything Claude Code (ECC) skills, agents and workflows selectively.

For major implementations:
- Plan the architecture before coding.
- Use relevant frontend development skills.
- Perform code review and verification.
- Test functionality and responsiveness.

For minor changes:
- Use a lightweight workflow.
- Avoid unnecessary agents and excessive analysis.
- Make only the requested changes.

Project-specific instructions take priority over generic ECC recommendations.

## Code Quality

- Write clean, readable and maintainable code.
- Use semantic HTML and accessible controls.
- Use reusable CSS variables.
- Avoid duplicated code and unnecessary complexity.
- Optimise image sizes and loading.
- Ensure keyboard accessibility.
- Fix console errors and broken asset paths.

## File Modification Rules

- Work directly inside the currently opened project.
- Do not create duplicate projects or unnecessary files.
- Do not modify unrelated files or sections.
- Preserve existing functionality.
- Do not delete important files without approval.
- Do not introduce new dependencies without approval.

## Git and Deployment Rules

- Preserve the existing Git configuration.
- Never automatically commit, push, merge or deploy.
- Do not modify remote repositories without explicit permission.
- Keep the project compatible with static hosting and future Laravel integration.
- Do not expose credentials, sensitive files or customer data.

## Communication and Token Efficiency

- Keep explanations concise.
- Avoid repeating these project instructions.
- Ask questions only when genuinely necessary.
- Avoid unnecessary file scanning and redundant analysis.
- Report modified files and completed functionality after each task.
- Clearly disclose unresolved issues and integration requirements.
- Never claim testing was completed unless it was actually performed.

## Definition of Done

A task is complete when:

- The requested design is implemented.
- Functionality has been verified.
- Responsive layouts have been checked.
- No unrelated functionality has been broken.
- Known issues and remaining requirements are documented.
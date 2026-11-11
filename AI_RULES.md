# Project Guidance

## Tech stack
- React for the user interface.
- TypeScript for application code and type safety.
- React Router for client-side routing; keep route definitions in `src/App.tsx`.
- Tailwind CSS for styling, layout, spacing, colors, and responsive behavior.
- shadcn/ui for accessible, reusable UI primitives and patterns.
- Radix UI underpins the available shadcn/ui components; use it through shadcn/ui where possible.
- lucide-react for interface icons.
- Source code belongs in `src/`; pages belong in `src/pages/` and reusable components in `src/components/`.
- `src/pages/Index.tsx` is the default page and should include any new components that need to appear on the main page.

## Library and implementation rules
- Use shadcn/ui components for standard interface elements such as buttons, inputs, dialogs, menus, and cards. Do not edit the prebuilt shadcn/ui component files; compose or wrap them in new components instead.
- Use Radix UI directly only when a required accessible primitive is not already provided by the available shadcn/ui components.
- Use Tailwind utility classes for component styling. Avoid introducing another styling system or adding one-off global CSS when utilities are sufficient.
- Use lucide-react for icons; do not add a separate icon library.
- Use React Router for navigation and route handling, with all routes declared in `src/App.tsx`.
- Keep page-level views in `src/pages/` and reusable UI in `src/components/`. Use TypeScript and keep changes focused on the requested feature.

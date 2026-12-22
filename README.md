# 3D Electro World — first web build

**Designed and Developed by: RAVIRAJ MAHAJAN**

This is the first front-end foundation for the independent 3D Electro World website. It includes:

- A public landing page with a short introduction and 3D machine showcase.
- Three interactive procedural 3D preview models: induction motor, transformer and DC machine.
- Mouse/touch orbit controls and zoom in the 3D preview.
- A dedicated access page with two sections: System Director and Teacher Login.
- A cursor-reactive water-ripple canvas mounted only on the access page.
- Teacher access interface states for normal login, access request and gift-code redemption.
- Responsive layout for desktop, tablet and phone.
- The requested attribution in the footer and access page.

## Important implementation status

This is a **front-end starter**, not a secure production authentication system. The login forms deliberately do not grant access or save passwords. Their notices explain that the protected backend is not connected yet.

The following must be implemented before real teachers use the website:

1. Secure authentication for the System Director and teachers.
2. Director approval queue for teacher access requests.
3. Server-side generation and redemption of 8- or 10-character codes, with atomic usage limits (for example, two or three redemptions).
4. Role-based authorisation so only approved teachers or valid code redeemers can access the subject library.
5. Protected storage and audit records. Never put director passwords, service-role keys or code-generation secrets in frontend files.

The preview models are procedural visual stand-ins created from basic 3D geometry. They are not manufacturing-grade CAD assets, exploded assemblies, cutaway models or validated engineering simulators. Those require carefully sourced or custom-built component-level GLB models and a separately validated physics engine.

## Run locally

Requirements: Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

For a production build:

```bash
npm run build
npm run preview
```

## GitHub Pages

The Vite configuration currently uses `base: './'`, which is suitable for a project site under a repository sub-path. Build output is written to `dist/`. Configure GitHub Pages to publish the `dist` output using a GitHub Actions workflow, or use the repository's deployment action in a later setup step.

## Technology

- React
- Vite
- Three.js
- React Three Fiber (stable v9 line)
- Drei
- Lucide React

React Three Fiber is paired with React 19. The official documentation notes that Fiber v9 pairs with React v19; this starter intentionally avoids the v10 alpha line.

## Next development stage

1. Finalise the visual design with the owner.
2. Connect the secure backend and real login/approval/gift-code workflows.
3. Build the authenticated 40–50 subject dashboard.
4. Replace preview geometry with accurate component-level 3D assets.
5. Add assembled, exploded, isolated-component and cutaway modes.
6. Implement and validate the electrical machine simulations and graphs.

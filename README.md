# Apna Kisan Connect

> A multilingual digital agriculture dashboard designed to help farmers make better decisions about weather, crop health, irrigation, markets, buyers, government schemes, finance, and farm records.

[![Project Expo Award](https://img.shields.io/badge/IGNITE--2K26-Second%20Prize-success)](assets/project-expo-certificate.png)
[![React](https://img.shields.io/badge/React-UI-61DAFB?logo=react&logoColor=111827)](https://react.dev/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-f7df1e?logo=javascript&logoColor=111827)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Status](https://img.shields.io/badge/status-college%20project-blue)](#project-status)

## Recognition

According to Siddardha, this project won **Second Prize** at **IGNITE–2K26, the National Level Project Expo–2K26**, held on **24 February 2026** at **Narsimha Reddy Engineering College**, Secunderabad, Telangana. The accompanying certificate records project merit/appreciation, the project title as **“Asana Kisan Using Modern Technology”**, and **Siddardha Beemanapelli** as the recipient.

The award certificate is included in [`assets/project-expo-certificate.png`](assets/project-expo-certificate.png).

## Why this project matters

Agricultural decisions are often spread across disconnected sources: weather forecasts, market prices, crop observations, financial records, public schemes, and buyer contacts. Apna Kisan Connect brings these workflows into one farmer-oriented interface. The design emphasizes clear visual hierarchy, responsive layouts, multilingual access, and practical decision support rather than presenting raw information alone.

## Key capabilities

| Area | What the project demonstrates |
|---|---|
| Farmer dashboard | A central overview of farm health, priorities, alerts, and quick actions. |
| Weather and climate | Current conditions, forecasts, alerts, and agriculture-oriented guidance. |
| Market intelligence | Crop prices, trends, demand levels, market locations, and practical tips. |
| Buyer connections | Verified-buyer style cards, ratings, offers, payment methods, and contact actions. |
| Crop monitoring | Growth progress, health state, pest risk, expected harvest, and yield indicators. |
| Irrigation management | Watering recommendations, soil-moisture guidance, scheduling, and conservation tips. |
| Farm records | Crop-wise costs, income, profit analysis, and visual financial summaries. |
| Schemes, loans, and insurance | Eligibility, documents, benefits, comparisons, and application guidance. |
| Multilingual experience | English plus Hindi, Telugu, Tamil, Kannada, Malayalam, Marathi, Bengali, and Gujarati support in the documented implementation. |
| AI-style assistance | A contextual chat experience with farmer-focused quick replies and simulated responses. |
| Profile editing | Editable farmer profile fields with save and cancel flows. |

## Technical highlights

The source demonstrates a component-driven React interface with reusable primitives for cards, buttons, badges, forms, icons, charts-style summaries, navigation, authentication screens, dashboard pages, and contextual chat. A notable engineering fix keeps components at module scope and uses CSS-based focus styling so form inputs do not lose focus or remount on every keystroke.

The supplied implementation documentation also describes a centralized JSON data model for dashboard sections. The current showcase repository preserves the supplied source and documentation faithfully; it does not claim a production backend, live sensor network, real-time market feed, or persistent database unless those integrations are added later.

## Project structure

```text
.
├── assets/
│   └── project-expo-certificate.png
├── docs/
│   ├── DATABASE_DOCUMENTATION.md
│   ├── IMPLEMENTATION_SUMMARY.md
│   └── LANGUAGE_PROFILE_IMPLEMENTATION.md
├── src/
│   └── App.jsx
├── .gitignore
├── index.html
├── package.json
└── README.md
```

## Run locally

This repository is packaged as a lightweight Vite + React showcase so that the supplied JSX can be explored locally.

```bash
npm install
npm run dev
```

Then open the local URL printed by Vite. Create a production build with:

```bash
npm run build
npm run preview
```

## Project status

**Current status: portfolio showcase / college project.** The source and implementation notes are ready for review. The next production steps would be to split the monolithic JSX into feature modules, add a real authentication and API layer, connect live weather and market data, persist profiles and farm records, add automated tests, and introduce role-based data privacy.

## Future roadmap

| Priority | Planned improvement | Engineering value |
|---|---|---|
| 1 | Extract reusable components and feature modules | Improves maintainability and testability. |
| 2 | Replace demonstration data with authenticated APIs | Enables real farmer-specific workflows. |
| 3 | Add validation, loading, error, and empty states | Makes the product more reliable in real use. |
| 4 | Add automated unit and end-to-end tests | Protects critical forms and dashboard flows. |
| 5 | Add offline support and low-bandwidth optimizations | Better serves rural connectivity conditions. |
| 6 | Add accessibility checks and screen-reader labels | Improves inclusive usability. |

## Author

**Siddardha Beemanapelli**  
GitHub: [@neville624](https://github.com/neville624)  
LinkedIn: [siddardha-beemanapelli](https://www.linkedin.com/in/siddardha-beemanapelli-b097a5380/)

## License

This repository is published as a portfolio and educational project. Add a project-specific open-source license before accepting external contributions or redistributing the code.

## References

[1]: https://react.dev/ "React documentation"
[2]: https://vite.dev/ "Vite documentation"
[3]: https://developer.mozilla.org/en-US/docs/Web/JavaScript "MDN JavaScript documentation"

The feature descriptions and implementation claims in this README are based on the supplied source and project documentation in this repository.

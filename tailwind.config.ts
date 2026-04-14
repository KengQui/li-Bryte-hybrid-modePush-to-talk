module.exports = {
  content: ["./client/index.html", "./client/src/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{html,js,ts,jsx,tsx}",
    "app/**/*.{ts,tsx}",
    "components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        "accent-icondark": "var(--accent-icondark)",
        "action-monochromedisabledonlight":
          "var(--action-monochromedisabledonlight)",
        "action-monochromeenabledondark":
          "var(--action-monochromeenabledondark)",
        "action-monochromeenabledonlight":
          "var(--action-monochromeenabledonlight)",
        "action-monochromelowemphasisenabledonlight":
          "var(--action-monochromelowemphasisenabledonlight)",
        "action-monochromeselectedonlight":
          "var(--action-monochromeselectedonlight)",
        actionactionenabled: "var(--actionactionenabled)",
        actionmonochromehighenabled: "var(--actionmonochromehighenabled)",
        actiontextactionenabled: "var(--actiontextactionenabled)",
        "annotationannotation-on-dark": "var(--annotationannotation-on-dark)",
        badgegreen: "var(--badgegreen)",
        badgeimportant: "var(--badgeimportant)",
        borderborderhighemphasisonlight:
          "var(--borderborderhighemphasisonlight)",
        borderborderlowemphasisonlight: "var(--borderborderlowemphasisonlight)",
        borderbordermidemphasisonlight: "var(--borderbordermidemphasisonlight)",
        brandbrand: "var(--brandbrand)",
        focusfocusborderondark: "var(--focusfocusborderondark)",
        focusfocusborderonlight: "var(--focusfocusborderonlight)",
        "illustrative-iconteal-dark": "var(--illustrative-iconteal-dark)",
        "illustrative-iconteal-light": "var(--illustrative-iconteal-light)",
        statusimportantondark: "var(--statusimportantondark)",
        surfaceaisurfacedarker: "var(--surfaceaisurfacedarker)",
        surfacesurfacelight: "var(--surfacesurfacelight)",
        surfacesurfacelightdarker: "var(--surfacesurfacelightdarker)",
        "text-colortexthighemphasisonlight":
          "var(--text-colortexthighemphasisonlight)",
        "text-colortextlowemphasisonlight":
          "var(--text-colortextlowemphasisonlight)",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      fontFamily: {
        "avatar-md": "var(--avatar-md-font-family)",
        "button-md-enabled": "var(--button-md-enabled-font-family)",
        "button-md-monochrome": "var(--button-md-monochrome-font-family)",
        "copy-md": "var(--copy-md-font-family)",
        "copy-sm": "var(--copy-sm-font-family)",
        "copy-xs": "var(--copy-xs-font-family)",
        "data-md-high": "var(--data-md-high-font-family)",
        "data-md-mid": "var(--data-md-mid-font-family)",
        "data-sm-mid": "var(--data-sm-mid-font-family)",
        "data-xs-condensed-high": "var(--data-xs-condensed-high-font-family)",
        "data-xs-low": "var(--data-xs-low-font-family)",
        "data-xs-mid": "var(--data-xs-mid-font-family)",
        "form-sm-enabled": "var(--form-sm-enabled-font-family)",
        "heading-heading-2xs": "var(--heading-heading-2xs-font-family)",
        "heading-heading-md": "var(--heading-heading-md-font-family)",
        "heading-heading-sm": "var(--heading-heading-sm-font-family)",
        "heading-heading-xs": "var(--heading-heading-xs-font-family)",
        "heading-tab-heading": "var(--heading-tab-heading-font-family)",
        sans: [
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
          '"Apple Color Emoji"',
          '"Segoe UI Emoji"',
          '"Segoe UI Symbol"',
          '"Noto Color Emoji"',
        ],
      },
      boxShadow: {
        "sys-elevation-elevation-floatingcontainer":
          "var(--sys-elevation-elevation-floatingcontainer)",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
    container: { center: true, padding: "2rem", screens: { "2xl": "1400px" } },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
  darkMode: ["class"],
};

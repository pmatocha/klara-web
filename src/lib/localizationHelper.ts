import { therapySectionId } from "./constants";

type T = (key: string) => string;

export function buildHomeNav(t: T) {
  return [
    { href: "#o-mne", label: t("nav.about") },
    { href: "#sluzby", label: t("nav.services") },
    { href: `#${therapySectionId}`, label: t("therapy.title") },
    { href: "#vzdelani", label: t("nav.experience") },
    { href: "#kontakt", label: t("nav.contact") },
  ];
}

export function buildLocalization(t: T) {
    const header = {
        name: t("header.name"),
    };

  const therapy = {
    title: t("therapy.title"),
    intro: t("therapy.intro"),
    steps: ["contact", "appointment", "firstMeeting", "continuedWork"].map((step) => ({
      title: t(`therapy.steps.${step}.title`),
      body: t(`therapy.steps.${step}.body`),
    })),
  };

  const hero = {
    name: t("hero.name"),
    kicker: t("hero.kicker"),
    lead1: t("hero.lead1"),
    lead2: t("hero.lead2"),
    ctaPrimary: t("hero.ctaPrimary"),
    therapyLink: { href: `#${therapySectionId}`, label: therapy.title },
    card1Title: t("hero.card1.title"),
    card1Topics: ["anxiety", "stress", "depression", "emotions", "existential", "intimacy", "panic", "eating", "psychosomatics", "breakup", "growth", "confidence", "burnout", "relationships", "health"].map((topic) =>
      t(`hero.card1.topics.${topic}`)
    ),
    card1Action: t("hero.card1.action"),
    card2Title: t("hero.card2.title"),
    card2Preview: t("hero.card2.preview"),
    card2Action: t("hero.card2.action"),
    photoAlt: t("hero.photoAlt"),
    whereAddress: t("hero.whereAddress"),
    cardsBack: t("hero.cardsBack"),
    mapLabel: t("contact.cards.address.mapTitle"),
    mapLoading: t("hero.mapLoading"),
    };
    
    const about = {
       body: t("about.body"),
       title: t("about.title"),
    }

  const services = {
    title: t("services.title"),
    bullets: {
      individual: t("services.bullets.individual"),
      teens: t("services.bullets.teens"),
    },
    paymentLabel: t("services.paymentLabel"),
    paymentText: t("services.paymentText"),
    priceCard: {
      title: t("services.priceCard.title"),
      line: t("services.priceCard.line"),
      expanded: {
        col1Title: t("services.priceCard.expanded.col1Title"),
        col2Title: t("services.priceCard.expanded.col2Title"),
        mode: t("services.priceCard.expanded.mode"),
        duration: t("services.priceCard.expanded.duration"),
        price: t("services.priceCard.expanded.price"),
      },
    },
    cancelCard: {
      title: t("services.cancelCard.title"),
      preview: t("services.cancelCard.preview"),
      expanded: t("services.cancelCard.expanded"),
    },
    moreLabel: t("hero.moreLabel"),
    };
    
    const experience = {
  title: t("experience.title"),
  cards: {
    work: {
      title: t("experience.cards.work.title"),
      preview: t("experience.cards.work.preview"),
      items: [
        { title: t("experience.cards.work.items.item1.title"), meta: t("experience.cards.work.items.item1.meta") },
      ],
    },
    education: {
      title: t("experience.cards.education.title"),
      preview: t("experience.cards.education.preview"),
      items: [{ title: t("experience.cards.education.items.item1.title") }],
    },
    training: {
      title: t("experience.cards.training.title"),
      tooltip: t("experience.cards.training.tooltip"),
      preview: t("experience.cards.training.preview"),
      items: [{ title: t("experience.cards.training.items.item1.title") }],
    },
    courses: {
      title: t("experience.cards.courses.title"),
      tooltip: t("experience.cards.courses.tooltip"),
      preview: t("experience.cards.courses.preview"),
      items: [
        { title: t("experience.cards.courses.items.item1.title") },
        { title: t("experience.cards.courses.items.item2.title") },
        { title: t("experience.cards.courses.items.item3.title") },
      ],
    },
  },
};

  const contact = {
    title: t("contact.title"),
    subtitle: t("contact.subtitle"),
    intro: t("contact.intro"),
    form: {
      email: t("contact.form.email"),
      phone: t("contact.form.phone"),
      message: t("contact.form.message"),
      send: t("contact.form.send"),
      previewNotice: t("contact.form.previewNotice"),
    },
    cards: {
      office: {
        title: t("contact.cards.office.title"),
        description: t("contact.cards.office.description"),
        photoLabel: t("contact.cards.office.photoLabel"),
        imageSrc: "/ordinace.jpeg",
        imageAlt: t("contact.cards.office.imageAlt"),
      },
      address: {
        title: t("contact.cards.address.title"),
        text: t("contact.cards.address.text"),
        mapTitle: t("contact.cards.address.mapTitle"),
      },
    },
  };

  return { header, hero, about, services, therapy, experience, contact };
}

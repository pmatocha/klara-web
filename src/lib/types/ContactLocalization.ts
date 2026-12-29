export type ContactLocalization = {
  title: string;
  subtitle: string;
  intro: string;
  form: {
    email: string;
    phone: string;
    message: string;
    send: string;
    previewNotice: string;
  };
  cards: {
    office: {
      title: string;
      description: string;
      photoLabel: string;
      imageSrc: string;
      imageAlt: string;
    };
    address: {
      title: string;
      text: string;
      mapTitle: string;
    };
  };
};

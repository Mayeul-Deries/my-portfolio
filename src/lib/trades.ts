// Texts of the pages written for one line of business. French only: they answer searches made in French.
// Offers and projects are slugs looked up in the content, so prices and titles never get out of date here.
type Item = { title: string; text: string };

export type Trade = {
  slug: string;
  /** Short name in the footer and the breadcrumb. */
  label: string;
  title: string;
  description: string;
  h1: string;
  intro: string;
  pointsTitle: string;
  points: Item[];
  casesTitle: string;
  cases: Item[];
  contentTitle: string;
  content: string[];
  offers: string[];
  projects: string[];
  faqs: { question: string; answer: string }[];
};

export const trades: Trade[] = [
  {
    "slug": "creation-site-internet-artisan-grenoble",
    "label": "Artisans",
    "title": "Création de site internet artisan à Grenoble",
    "description": "Sites internet pour artisans : chantiers en photos, zone d'intervention, demandes de devis complètes. Prix au forfait, à Grenoble et à distance.",
    "h1": "Un site internet pour présenter vos chantiers et recevoir des demandes de devis",
    "intro": "Avant d'appeler un artisan, on regarde ses réalisations et on vérifie qu'il intervient dans sa commune. Votre site montre vos chantiers, indique votre zone d'intervention et permet de demander un devis.",
    "pointsTitle": "Ce que votre site vous apporte",
    "points": [
      {
        "title": "Vos futurs clients voient votre travail",
        "text": "Vos photos de chantier sont présentées avec l'avant, l'après et une courte description. Un client qui hésite entre plusieurs artisans peut juger par lui-même."
      },
      {
        "title": "Vous évitez des déplacements inutiles",
        "text": "Le formulaire demande la ville, le type de travaux, le délai souhaité et quelques photos. Vous savez si le chantier vous intéresse avant de prendre la route."
      },
      {
        "title": "Vous recevez des demandes même quand vous ne pouvez pas décrocher",
        "text": "Le client décrit ses travaux sur le site. Vous recevez sa demande par e-mail et vous le rappelez quand vous êtes disponible."
      }
    ],
    "casesTitle": "Des exemples selon votre métier",
    "cases": [
      {
        "title": "Plombier ou électricien",
        "text": "Votre numéro reste visible en haut de l'écran pour les urgences. Pour des travaux prévus, comme une salle de bains, le client remplit le formulaire et joint des photos."
      },
      {
        "title": "Menuisier, peintre ou carreleur",
        "text": "Vos chantiers sont classés par pièce ou par type de travaux. Le client trouve un projet proche du sien et peut le citer en exemple dans sa demande."
      },
      {
        "title": "Paysagiste ou maçon",
        "text": "Chaque réalisation indique la commune et la durée des travaux. Vous pouvez aussi afficher vos prochaines disponibilités, pour que le client sache quand vous pourriez commencer."
      }
    ],
    "contentTitle": "Ce que votre site peut contenir",
    "content": [
      "Vos chantiers en photos, avant et après",
      "Une présentation claire de vos métiers",
      "Votre zone d'intervention",
      "Un formulaire de devis avec ajout de photos",
      "Vos assurances, labels et certifications",
      "Un bouton pour vous appeler depuis le téléphone"
    ],
    "offers": [
      "site-vitrine",
      "site-vitrine-admin"
    ],
    "projects": [],
    "faqs": [
      {
        "question": "Je n'ai pas le temps de m'occuper d'un site. Que dois-je faire ?",
        "answer": "Vous me donnez vos photos et vos informations, je m'occupe de la mise en page, du formulaire et de la mise en ligne. Chaque semaine, vous regardez l'avancement et vous me dites ce qu'il faut ajuster."
      },
      {
        "question": "Pourrai-je ajouter un chantier moi-même ?",
        "answer": "Oui, avec la formule Site vitrine complet : vous ajoutez les photos et quelques lignes depuis votre téléphone, sans connaissance technique."
      },
      {
        "question": "Mon site apparaîtra-t-il sur Google ?",
        "answer": "Il est conçu pour : pages rapides, métier et zone d'intervention clairement indiqués. Votre place dépend aussi de vos concurrents et de vos avis, donc je ne promets pas la première position. La formule Site vitrine complet comprend aussi votre fiche Google, créée ou améliorée."
      },
      {
        "question": "Pouvez-vous aussi automatiser mes devis ?",
        "answer": "Oui, c'est un projet à part. Par exemple, une demande reçue par le formulaire peut remplir un brouillon à partir de votre modèle de devis. Vous le relisez avant de l'envoyer."
      }
    ]
  },
  {
    "slug": "creation-site-internet-commerce-grenoble",
    "label": "Commerces",
    "title": "Création de site internet commerce à Grenoble",
    "description": "Sites internet pour commerces de proximité : horaires, produits, nouveautés et commandes. Prix au forfait, à Grenoble et à distance.",
    "h1": "Un site internet pour attirer des clients dans votre commerce",
    "intro": "Avant de se déplacer, un client cherche vos horaires, votre adresse et ce que vous vendez. Votre site réunit ces informations au même endroit. Selon la formule choisie, vous pouvez les modifier vous-même.",
    "pointsTitle": "Ce que votre site vous apporte",
    "points": [
      {
        "title": "Vos clients trouvent les bons horaires",
        "text": "Jour férié, congés, fermeture exceptionnelle : vous mettez vos horaires à jour en quelques minutes. Vos clients ne trouvent plus porte close."
      },
      {
        "title": "Vos nouveautés sont visibles en ligne",
        "text": "Un arrivage, une dégustation, une promotion : vous publiez une photo et quelques lignes. Vos clients sont au courant sans passer devant votre vitrine."
      },
      {
        "title": "Vous êtes moins souvent interrompu par le téléphone",
        "text": "Vos produits, vos horaires et les réponses aux questions courantes sont sur le site. Les demandes particulières arrivent par e-mail, et vous y répondez au calme."
      }
    ],
    "casesTitle": "Des exemples selon votre commerce",
    "cases": [
      {
        "title": "Boutique indépendante",
        "text": "Vos produits sont présentés en photo. Le client demande à réserver un article, puis vient le chercher en boutique. Vous n'avez pas de vente en ligne à gérer."
      },
      {
        "title": "Fleuriste, caviste ou traiteur",
        "text": "Pour un mariage ou un repas, le client remplit un formulaire avec la date, le budget et ses envies. Vous préparez votre proposition avant de le rappeler."
      },
      {
        "title": "Commerce avec plusieurs salariés",
        "text": "En plus du site, je peux créer un outil interne pour le planning, les documents et les messages de l'équipe. J'ai participé à la création de Pharmadesk, un outil de ce type installé en première version dans une pharmacie."
      }
    ],
    "contentTitle": "Ce que votre site peut contenir",
    "content": [
      "Vos horaires, faciles à modifier",
      "Votre adresse, un plan et les accès",
      "Vos produits ou vos rayons en photo",
      "Vos nouveautés et vos événements",
      "Un formulaire pour les commandes et les questions",
      "Un lien vers vos réseaux et vos avis"
    ],
    "offers": [
      "site-vitrine",
      "site-vitrine-admin"
    ],
    "projects": [
      "pharmadesk"
    ],
    "faqs": [
      {
        "question": "Faut-il vendre en ligne ?",
        "answer": "Non. Un site peut simplement montrer vos horaires, vos produits et vos nouveautés pour faire venir en boutique. La vente en ligne est un projet plus important, que nous chiffrerions à part."
      },
      {
        "question": "Qui met le site à jour ?",
        "answer": "Vous, depuis un téléphone ou un ordinateur, avec la formule Site vitrine complet. Si vous préférez ne pas y toucher, je peux m'en occuper pour un montant mensuel fixé dans le devis."
      },
      {
        "question": "J'ai déjà une fiche Google et une page Facebook. Est-ce suffisant ?",
        "answer": "C'est un bon début. Un site permet d'en dire plus, avec vos mots et vos photos, et il vous appartient. Votre fiche Google et votre page peuvent ensuite y renvoyer."
      },
      {
        "question": "Combien de temps faut-il ?",
        "answer": "Quatre semaines maximum pour un site vitrine, à partir du moment où j'ai vos textes et vos photos. La date exacte est écrite dans le devis."
      }
    ]
  },
  {
    "slug": "creation-site-internet-bien-etre-grenoble",
    "label": "Praticiens bien-être",
    "title": "Création de site internet bien-être à Grenoble",
    "description": "Sites internet pour praticiens bien-être : séances expliquées, tarifs clairs et demandes de rendez-vous. Prix au forfait, à Grenoble et à distance.",
    "h1": "Un site internet pour présenter vos séances et recevoir des demandes de rendez-vous",
    "intro": "Massage, sophrologie, yoga : avant de réserver, une personne veut savoir qui vous êtes, comment se passe une séance et combien elle coûte. Votre site répond à ces questions et lui permet de vous écrire.",
    "pointsTitle": "Ce que votre site vous apporte",
    "points": [
      {
        "title": "Vos séances sont faciles à comprendre",
        "text": "Chaque séance est expliquée : déroulement, durée, tarif. Une personne qui n'a jamais essayé sait à quoi s'attendre."
      },
      {
        "title": "Votre parcours donne confiance",
        "text": "Vos formations, votre façon de travailler et des photos de votre cabinet rassurent une personne qui ne vous connaît pas encore."
      },
      {
        "title": "Vous recevez des demandes pendant vos séances",
        "text": "Quand vous êtes avec quelqu'un, vous ne pouvez pas répondre au téléphone. La personne propose un créneau sur le site, et vous le confirmez plus tard."
      }
    ],
    "casesTitle": "Des exemples selon votre pratique",
    "cases": [
      {
        "title": "Massage et réflexologie",
        "text": "Chaque massage est présenté avec sa durée, son tarif et ses contre-indications. Vous pouvez aussi proposer des bons cadeaux, à commander avec un formulaire."
      },
      {
        "title": "Sophrologie et relaxation",
        "text": "Vos accompagnements sont présentés selon le besoin : sommeil, stress, préparation d'un examen. La personne voit lequel lui correspond et combien de séances prévoir."
      },
      {
        "title": "Yoga et cours collectifs",
        "text": "Le planning de la semaine indique les cours, les niveaux et les lieux. Un nouvel élève peut demander un cours d'essai depuis le site."
      }
    ],
    "contentTitle": "Ce que votre site peut contenir",
    "content": [
      "Vos séances, avec leur déroulement, leur durée et leur tarif",
      "Votre parcours et vos formations",
      "Des photos de votre cabinet",
      "Un formulaire de demande de rendez-vous",
      "L'accès, le stationnement et vos horaires",
      "Les avis de vos clients, si vous en avez"
    ],
    "offers": [
      "site-vitrine",
      "site-vitrine-admin"
    ],
    "projects": [],
    "faqs": [
      {
        "question": "J'utilise déjà une plateforme de réservation. Un site sert-il encore ?",
        "answer": "Oui. La plateforme gère votre agenda, le site donne envie de vous choisir. Un bouton mène directement à votre page de réservation, et vous gardez l'outil que vous connaissez."
      },
      {
        "question": "Le rendez-vous est-il confirmé automatiquement ?",
        "answer": "Dans la version la plus simple, vous recevez la demande par e-mail et vous la confirmez vous-même. C'est ainsi que fonctionne la réservation d'appel de ce site. Si vous voulez un agenda relié et des confirmations automatiques, nous le prévoyons dans le devis."
      },
      {
        "question": "Puis-je parler des bienfaits de mes séances ?",
        "answer": "Oui, à condition de rester prudent : un site de bien-être ne doit pas promettre de guérir. Je vous signale les phrases qui me semblent risquées, et la validation finale vous revient."
      },
      {
        "question": "Je débute mon activité. Est-ce trop tôt ?",
        "answer": "Non. Une page bien faite suffit pour commencer : vos séances, vos tarifs, votre adresse et un formulaire. Vous pourrez ajouter des pages quand votre activité grandira."
      }
    ]
  },
  {
    "slug": "creation-site-internet-coach-sportif-grenoble",
    "label": "Coachs sportifs",
    "title": "Site internet pour coach sportif à Grenoble",
    "description": "Sites internet pour coachs sportifs : formules claires, séance d'essai et questionnaire de départ. Prix au forfait, à Grenoble et à distance.",
    "h1": "Un site internet pour présenter votre coaching et attirer de nouveaux élèves",
    "intro": "Une personne intéressée veut connaître vos formules, vos tarifs et le lieu des séances. Votre site présente tout cela clairement et lui permet de demander une séance d'essai.",
    "pointsTitle": "Ce que votre site vous apporte",
    "points": [
      {
        "title": "Vos formules et vos tarifs sont clairs",
        "text": "Séance seule, suivi sur plusieurs mois ou petit groupe : chacun peut comparer et choisir, sans devoir vous demander vos prix en message privé."
      },
      {
        "title": "Vous répondez moins souvent aux mêmes questions",
        "text": "Lieu des séances, niveau demandé, matériel : les réponses sont sur le site. Vos échanges portent sur l'objectif de la personne."
      },
      {
        "title": "On peut vous trouver ailleurs que sur les réseaux sociaux",
        "text": "Votre site peut apparaître sur Google quand quelqu'un cherche un coach près de chez lui. Vous ne dépendez plus seulement d'Instagram."
      }
    ],
    "casesTitle": "Des exemples selon votre façon de travailler",
    "cases": [
      {
        "title": "Coaching à domicile ou en extérieur",
        "text": "Une carte montre les communes où vous vous déplacez et les parcs où vous donnez vos séances. La personne voit tout de suite si vous venez près de chez elle."
      },
      {
        "title": "Suivi à distance",
        "text": "Le site explique comment se déroule le suivi : programme, appels, ajustements. Avant le premier appel, un questionnaire vous indique l'objectif et le niveau de la personne."
      },
      {
        "title": "Cours en petit groupe",
        "text": "Chaque créneau indique le lieu, le niveau et le nombre maximum de participants. Les inscriptions arrivent par e-mail, avec les coordonnées de chacun."
      }
    ],
    "contentTitle": "Ce que votre site peut contenir",
    "content": [
      "Vos formules et leurs tarifs, faciles à comparer",
      "Une demande de séance d'essai",
      "Un questionnaire sur l'objectif et le niveau",
      "Vos diplômes et votre carte professionnelle",
      "Vos vidéos et vos réseaux",
      "Les témoignages de vos élèves, avec leur accord"
    ],
    "offers": [
      "site-vitrine",
      "site-vitrine-admin"
    ],
    "projects": [],
    "faqs": [
      {
        "question": "J'ai déjà un compte Instagram. Ai-je besoin d'un site ?",
        "answer": "Pour vous faire connaître, il peut suffire. Pour présenter vos formules, vos tarifs et recevoir des demandes complètes, un site est plus clair. Le lien de votre profil peut y mener directement."
      },
      {
        "question": "Mes élèves peuvent-ils payer en ligne ?",
        "answer": "C'est possible, pour une séance ou un forfait. Ce n'est pas compris dans la formule Site vitrine : nous le chiffrons dans le devis si vous en avez besoin."
      },
      {
        "question": "Peut-on préparer les programmes automatiquement ?",
        "answer": "Oui, c'est une automatisation à part. Par exemple, le questionnaire rempli peut préparer un brouillon de programme à partir de vos modèles. Vous le relisez avant de l'envoyer."
      },
      {
        "question": "Puis-je changer mes tarifs moi-même ?",
        "answer": "Oui, avec la formule Site vitrine complet. Vous modifiez vos textes, vos photos et vos prix depuis un ordinateur ou un téléphone, sans connaissance technique."
      }
    ]
  },
  {
    "slug": "creation-site-internet-pro-animalier-grenoble",
    "label": "Pros animaliers",
    "title": "Site internet pour pro animalier à Grenoble",
    "description": "Sites internet pour toiletteurs, éducateurs canins et pet-sitters : tarifs par animal et demandes complètes. À Grenoble et à distance.",
    "h1": "Un site internet pour présenter vos services aux propriétaires d'animaux",
    "intro": "Vous êtes toiletteur, éducateur canin ou pet-sitter ? Votre site présente vos services et vos tarifs. Avant le rendez-vous, un formulaire vous donne aussi les informations utiles sur l'animal : race, taille, caractère.",
    "pointsTitle": "Ce que votre site vous apporte",
    "points": [
      {
        "title": "Vous donnez un prix plus juste",
        "text": "Le formulaire demande la race, le poids, l'état du poil et le caractère de l'animal, avec une photo si besoin. Vous estimez plus facilement la durée et le tarif."
      },
      {
        "title": "Vous travaillez sans être interrompu",
        "text": "Pendant un toilettage ou une promenade, les demandes arrivent par e-mail. Vous répondez quand vous avez terminé."
      },
      {
        "title": "Vous rassurez les propriétaires",
        "text": "Vos diplômes, votre façon de travailler et des photos de vos locaux les aident à vous confier leur animal."
      }
    ],
    "casesTitle": "Des exemples selon votre métier",
    "cases": [
      {
        "title": "Toilettage",
        "text": "Vos tarifs sont affichés selon la taille et le type de poil, avec des photos avant et après. Le propriétaire a une idée du prix avant de prendre rendez-vous."
      },
      {
        "title": "Éducation canine",
        "text": "Vos séances sont présentées selon le besoin : le chien tire en laisse, aboie ou supporte mal d'être seul. Le propriétaire décrit la situation dans un questionnaire, et vous préparez la première séance."
      },
      {
        "title": "Garde et promenade",
        "text": "Une carte montre où vous vous déplacez, et les périodes déjà complètes sont indiquées. Avant les vacances, les propriétaires voient s'il vous reste de la place."
      }
    ],
    "contentTitle": "Ce que votre site peut contenir",
    "content": [
      "Vos prestations et vos tarifs, par animal et par taille",
      "Un formulaire sur l'animal, avec photo",
      "Votre zone de déplacement ou votre adresse",
      "Vos diplômes et vos certifications",
      "Des photos avant et après, ou de vos journées",
      "Vos règles : vaccins, annulation, retard"
    ],
    "offers": [
      "site-vitrine",
      "site-vitrine-admin"
    ],
    "projects": [],
    "faqs": [
      {
        "question": "Peut-on demander des informations différentes selon l'animal ?",
        "answer": "Oui. Pour un chien, le formulaire peut demander la race et le comportement. Pour un chat, il pose d'autres questions. Nous écrivons ces questions ensemble, à partir de celles que vous posez déjà au téléphone."
      },
      {
        "question": "Les propriétaires peuvent-ils envoyer des photos ?",
        "answer": "Oui, directement dans le formulaire. Vous les recevez avec la demande."
      },
      {
        "question": "Peut-on envoyer un rappel automatique avant les rendez-vous ?",
        "answer": "Oui, c'est une automatisation à part. Un message peut partir la veille pour confirmer l'heure, ou quelques semaines après un toilettage pour proposer le suivant."
      },
      {
        "question": "Puis-je indiquer mes congés moi-même ?",
        "answer": "Oui, avec la formule Site vitrine complet. Vous modifiez vos disponibilités, vos tarifs et vos photos depuis votre téléphone."
      }
    ]
  },
  {
    "slug": "automatisation-petite-entreprise-grenoble",
    "label": "Automatisation",
    "title": "Automatisation et IA pour PME à Grenoble",
    "description": "Factures, devis, relances, e-mails : j'automatise les tâches répétitives des petites entreprises. Prix au forfait, à Grenoble et à distance.",
    "h1": "Gagnez du temps en automatisant vos tâches répétitives",
    "intro": "Recopier une commande, relancer une facture, trier des e-mails : ces tâches ne prennent que quelques minutes, mais elles reviennent chaque semaine. Je crée des outils qui les font à votre place. Les décisions importantes vous reviennent toujours.",
    "pointsTitle": "Trois situations où automatiser est utile",
    "points": [
      {
        "title": "Vous recopiez les mêmes informations",
        "text": "Une commande reçue par e-mail est recopiée dans Excel, puis dans votre logiciel de facturation. L'outil peut la lire et remplir les deux à votre place."
      },
      {
        "title": "Vous oubliez des relances",
        "text": "Un devis sans réponse, une facture en retard : l'outil surveille les dates et prépare le message. Vous le validez avant l'envoi."
      },
      {
        "title": "Une seule personne sait comment faire",
        "text": "Quand elle est absente, le travail attend. Avant d'automatiser une tâche, nous écrivons ses étapes : toute l'équipe sait alors comment elle se déroule."
      }
    ],
    "casesTitle": "Trois exemples, étape par étape",
    "cases": [
      {
        "title": "Enregistrer les factures fournisseurs",
        "text": "La facture arrive par e-mail. L'outil lit le fournisseur, le montant et l'échéance, remplit votre tableau et range le document. S'il a un doute, il vous demande de vérifier."
      },
      {
        "title": "Préparer un devis à partir d'une demande",
        "text": "Le client remplit un formulaire. L'outil reprend ses réponses dans votre modèle de devis et vous prévient. Vous ajustez le prix, puis vous envoyez."
      },
      {
        "title": "Trier les e-mails",
        "text": "Chaque message est classé : demande de devis, facture, urgence, publicité. Vous commencez par les plus importants, avec un brouillon de réponse pour les questions courantes."
      }
    ],
    "contentTitle": "Comment se déroule le projet",
    "content": [
      "Nous choisissons la tâche qui vous prend le plus de temps",
      "Je vérifie que vos outils peuvent être reliés",
      "Je construis l'automatisation, puis nous la testons sur de vrais cas",
      "Les actions importantes attendent votre validation",
      "Vous recevez un guide d'utilisation"
    ],
    "offers": [
      "automatisation-ia",
      "application-sur-mesure"
    ],
    "projects": [
      "notes-de-frais",
      "videos-vers-notion"
    ],
    "faqs": [
      {
        "question": "Dois-je changer de logiciel ?",
        "answer": "Le but est de garder les vôtres. Je vérifie d'abord qu'ils peuvent être reliés. Si ce n'est pas possible, je vous le dis avant le devis."
      },
      {
        "question": "L'IA peut-elle se tromper ?",
        "answer": "Oui. C'est pourquoi les actions importantes, comme l'envoi d'un devis, attendent votre validation, et l'outil vous signale ses doutes. Quand une règle simple suffit, je n'utilise pas d'IA."
      },
      {
        "question": "Mes données sont-elles protégées ?",
        "answer": "Nous décidons ensemble des données auxquelles l'outil a accès, et il n'utilise que celles-là. Je choisis des services d'IA qui s'engagent à ne pas entraîner leurs modèles avec vos données."
      },
      {
        "question": "Y a-t-il un abonnement ensuite ?",
        "answer": "Certains outils en ont un. Son montant est indiqué dans le devis, avant que vous ne vous engagiez, et vous le payez directement."
      }
    ]
  }
];

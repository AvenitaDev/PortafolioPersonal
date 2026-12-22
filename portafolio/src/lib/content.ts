export type Lang = 'es' | 'en';
type Text = Record<Lang, string>;

export interface Project {
	id: string;
	/** Nombre corto, impreso en el panel del hero */
	short: Text;
	name: string;
	kind: Text;
	line: Text;
	detail: Text;
	period: Text;
	/** Color del cable */
	color: string;
	/** Conectores por los que pasa el cable, de la interfaz a la base de datos */
	chain: string[];
	shot: string;
	phones: string[];
	gallery: string[];
	url?: string;
	cta?: Text;
	layout: 'split' | 'wide' | 'compact';
}

const series = (folder: string, count: number) =>
	Array.from({ length: count }, (_, i) => `/${folder}/${i + 1}.avif`);

/** El orden es el de la página y el de los cables: el primero queda más cerca del contenido. */
export const projects: Project[] = [
	{
		id: 'la-mejor-opcion',
		short: { es: 'La Mejor Opción', en: 'La Mejor Opción' },
		name: 'La Mejor Opción',
		kind: { es: 'Compras para restaurantes', en: 'Restaurant purchasing' },
		line: {
			es: 'El equipo arma el pedido, el dueño lo aprueba y ambos lo siguen en tiempo real.',
			en: 'Staff place the order, the owner approves it and both track it in real time.'
		},
		detail: {
			es: 'Empezó como tienda para un proveedor de Mérida. Hoy también lleva inventario, mermas, recibos, gastos, nómina y finanzas.',
			en: 'It started as a store for a supplier in Mérida. Today it also runs inventory, waste, receipts, expenses, payroll and finance.'
		},
		period: { es: '2025 a hoy', en: '2025 to today' },
		color: '#f2b518',
		chain: ['SvelteKit', 'WebSocket', 'Go', 'PostgreSQL + S3'],
		shot: '/shots/lmo.webp',
		phones: ['/shots/lmo-cat.webp'],
		gallery: series('LaMejorOpcion', 5),
		url: 'https://lamejoropcion.com.mx',
		layout: 'split'
	},
	{
		id: 'integra-magnetismo',
		short: { es: 'Integra', en: 'Integra' },
		name: 'Integra Magnetismo',
		kind: { es: 'Herramienta para terapeutas', en: 'A tool for therapists' },
		line: {
			es: 'Una web y una app para consultar un catálogo ilustrado y llevar el historial de sesiones.',
			en: 'A website and a mobile app to browse an illustrated catalogue and keep session records.'
		},
		detail: {
			es: 'Hice la API, la web, la app nativa, los pagos en línea y las suscripciones de las tiendas. También tiene comunidad y directorio.',
			en: 'I built the API, the website, the native app, online payments and store subscriptions. It also has a community and a directory.'
		},
		period: { es: '2026 a hoy', en: '2026 to today' },
		color: '#7956d8',
		chain: ['React Native', 'SvelteKit', 'Go + Stripe', 'PostgreSQL'],
		shot: '/shots/imanes.webp',
		phones: ['/shots/imanes-m.webp'],
		gallery: [],
		url: 'https://integramagnetismo.com',
		layout: 'split'
	},
	{
		id: 'pedinche',
		short: { es: 'Pedinche', en: 'Pedinche' },
		name: 'Pedinche',
		kind: { es: 'Restaurante de barrio', en: 'Neighbourhood restaurant' },
		line: {
			es: 'El sitio de un restaurante mexicano de Mérida, con menú y reservaciones.',
			en: 'The website of a Mexican restaurant in Mérida, with menu and reservations.'
		},
		detail: {
			es: 'Por dentro tiene otra pieza: un sistema de encuestas que hice para el restaurante, con su propio panel y base de datos.',
			en: 'Behind it there is a second piece: a survey system I built for the restaurant, with its own admin panel and database.'
		},
		period: { es: '2025 a 2026', en: '2025 to 2026' },
		color: '#ed5729',
		chain: ['SvelteKit', 'Drizzle', 'PostgreSQL', 'Docker'],
		shot: '/shots/pedinche.webp',
		phones: ['/shots/pedinche-m.webp'],
		gallery: [],
		url: 'https://pedinche.com.mx',
		layout: 'wide'
	},
	{
		id: 'vive',
		short: { es: 'ViVe', en: 'ViVe' },
		name: 'ViVe',
		kind: { es: 'Reportes en el mapa, para CentroGeo', en: 'Reports on a map, for CentroGeo' },
		line: {
			es: 'Una app para registrar flora y situaciones de riesgo con fotos geolocalizadas.',
			en: 'An app to record plants and hazards with geotagged photos.'
		},
		detail: {
			es: 'La hice para un proyecto de investigación. Tiene avatares, torneos y un mapa de acciones.',
			en: 'I built it for a research project. It has avatars, tournaments and a map of actions.'
		},
		period: { es: 'Enero a junio de 2025', en: 'January to June 2025' },
		color: '#168958',
		chain: ['Flutter', 'Go', 'PostgreSQL', 'Traefik'],
		shot: '/shots/vive.webp',
		phones: ['/shots/vive-m.webp'],
		gallery: series('CentroGeo', 9),
		layout: 'split'
	},
	{
		id: 'descodificando',
		short: { es: 'Diccionario', en: 'Dictionary' },
		name: 'Descodificando Mi Cuerpo',
		kind: { es: 'Diccionario bioemocional', en: 'Bioemotional dictionary' },
		line: {
			es: 'Nació como app en Flutter. Después lo reconstruí para la web, con buscador y favoritos.',
			en: 'It began as a Flutter app. I later rebuilt it for the web, with search and favourites.'
		},
		detail: { es: '', en: '' },
		period: { es: '2025 a 2026', en: '2025 to 2026' },
		color: '#da4276',
		chain: ['SvelteKit', 'Go', 'PostgreSQL'],
		shot: '/shots/dic.webp',
		phones: [],
		gallery: series('IntegraExpansion', 6),
		url: 'https://diccionario.integra-expansion.com',
		layout: 'compact'
	},
	{
		id: 'codescanner',
		short: { es: 'CodeScanner', en: 'CodeScanner' },
		name: 'CodeScanner',
		kind: { es: 'Tu celular como lector de códigos', en: 'Your phone as a code scanner' },
		line: {
			es: 'Abre una sala en tu computadora y escanea con el celular. Los códigos llegan directo al navegador.',
			en: 'Open a room on your computer and scan with your phone. The codes land right in the browser.'
		},
		detail: { es: '', en: '' },
		period: { es: '2026', en: '2026' },
		color: '#2475e8',
		chain: ['SvelteKit', 'Chrome'],
		shot: '/shots/scan.webp',
		phones: [],
		gallery: [],
		url: 'https://scan.avenita.dev/',
		cta: { es: 'Abrir CodeScanner', en: 'Open CodeScanner' },
		layout: 'compact'
	}
];

export const ui = {
	es: {
		title: 'Adrián Vázquez Nieto, desarrollador full-stack y móvil',
		description:
			'Desarrollador independiente en Mérida, Yucatán. Desarrollo apps y sitios web, y administro los servidores donde funcionan.',
		skip: 'Saltar al contenido',
		nav: { work: 'Proyectos', about: 'Sobre mí', contact: 'Contacto' },
		lightsOff: 'Apagar la luz',
		lightsOn: 'Prender la luz',
		h1a: 'De la base de datos a tu celular.',
		h1b: 'Yo me encargo.',
		support:
			'Soy Adrián Vázquez Nieto, desarrollador independiente en Mérida, Yucatán. Desarrollo apps y sitios web, y administro los servidores donde funcionan.',
		write: 'Escríbeme',
		hint: 'Jala un cable y conéctalo a la pantalla.',
		input: 'Entrada',
		sources: 'Elige el proyecto que se ve en la pantalla',
		see: 'Ver proyecto',
		visit: 'Visitar sitio',
		gallery: 'Ver más pantallas',
		close: 'Cerrar',
		shotOf: 'Pantalla de',
		phoneOf: 'Versión móvil de',
		alsoTitle: 'También hice',
		also: [
			{
				name: 'SimpleProjector',
				text: 'App de escritorio de código abierto para proyectar imágenes, PDF y video. Electron y React.',
				url: 'https://github.com/AvenitaDev/SimpleProjector'
			},
			{
				name: 'Integra Expansión',
				text: 'El sitio que reúne el diccionario y la herramienta para terapeutas.',
				url: 'https://integra-expansion.com'
			},
			{
				name: 'SisteMéxico',
				text: 'En 2024 trabajé en su backend con Go y rediseñé dos apps de Android. Reduje el tiempo de arranque un 30 %.',
				url: ''
			}
		],
		aboutTitle: 'Me gusta saber qué hay detrás de la pared.',
		about: [
			'Soy ingeniero en sistemas y autodidacta. Trabajo por mi cuenta, uso Linux y administro mis propios servidores.',
			'Hasta tengo mis propios runners para construir y publicar las imágenes de Docker de mis proyectos.'
		],
		photoAlt: 'Adrián sonríe en la mesa de un restaurante, con una copa enfrente',
		contactTitle: '¿Qué quieres construir?',
		contactText: 'Cuéntame qué necesitas y qué tienes hasta ahora.',
		contactButton: 'Cuéntame tu proyecto',
		copy: 'Copiar correo',
		copied: 'Correo copiado',
		copyFail: 'No se pudo copiar. Selecciona el correo.'
	},
	en: {
		title: 'Adrián Vázquez Nieto, full-stack and mobile developer',
		description:
			'Freelance developer in Mérida, Mexico. I build apps and websites and manage the servers behind them.',
		skip: 'Skip to content',
		nav: { work: 'Projects', about: 'About', contact: 'Contact' },
		lightsOff: 'Turn the lights off',
		lightsOn: 'Turn the lights on',
		h1a: 'From the database to your phone.',
		h1b: 'I build it all.',
		support:
			"I'm Adrián Vázquez Nieto, a freelance developer in Mérida, Mexico. I build apps and websites and manage the servers behind them.",
		write: 'Write to me',
		hint: 'Pull a cable and plug it into the screen.',
		input: 'Input',
		sources: 'Choose the project shown on the screen',
		see: 'See project',
		visit: 'Visit site',
		gallery: 'See more screens',
		close: 'Close',
		shotOf: 'Screenshot of',
		phoneOf: 'Mobile version of',
		alsoTitle: 'I also built',
		also: [
			{
				name: 'SimpleProjector',
				text: 'An open-source desktop app for projecting images, PDFs and video. Electron and React.',
				url: 'https://github.com/AvenitaDev/SimpleProjector'
			},
			{
				name: 'Integra Expansión',
				text: 'The website that brings together the dictionary and the tool for therapists.',
				url: 'https://integra-expansion.com'
			},
			{
				name: 'SisteMéxico',
				text: 'In 2024 I worked on their Go backend and redesigned two Android apps. I cut startup time by 30%.',
				url: ''
			}
		],
		aboutTitle: "I like knowing what's behind the wall.",
		about: [
			"I'm a systems engineer and a self-taught developer. I work independently, use Linux and manage my own servers.",
			'I also host the CI runners that build and publish the Docker images for my projects.'
		],
		photoAlt: 'Adrián smiling at a restaurant table with a drink in front',
		contactTitle: 'What do you want to build?',
		contactText: 'Tell me what you need and what you have so far.',
		contactButton: 'Tell me about your project',
		copy: 'Copy email',
		copied: 'Email copied',
		copyFail: 'Could not copy. Select the email instead.'
	}
} as const;

export const contact = {
	email: 'avn2000inc@gmail.com',
	linkedin: 'https://linkedin.com/in/adrián-vázquez-nieto-2538ab322',
	github: 'https://github.com/AvenitaDev'
};
